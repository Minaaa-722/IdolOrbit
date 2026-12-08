import {
  MeshBasicMaterial, PerspectiveCamera,
  Raycaster, Scene, ShaderMaterial, Vector2, WebGLRenderer
} from "three";
import {
  OrbitControls
} from "three/examples/jsm/controls/OrbitControls";

// interfaces
import { IWord } from '../interfaces/IWord'

import { Basic } from './Basic'
import Sizes from '../Utils/Sizes'
import { Resources } from './Resources';

// earth 
import Earth from './Earth'
import Data from './Data'

export default class World {
  public basic: Basic;
  public scene: Scene;
  public camera: PerspectiveCamera;
  public renderer: WebGLRenderer
  public controls: OrbitControls;
  public sizes: Sizes;
  public material: ShaderMaterial | MeshBasicMaterial;
  public resources: Resources;
  public option: IWord;
  public earth: Earth;
  private readonly locationRaycaster = new Raycaster();
  private readonly pointer = new Vector2();
  private isPointerOverCanvas = false;


  constructor(option: IWord) {
    /**
     * 加载资源
     */
    this.option = option

    this.basic = new Basic(option.dom)
    this.scene = this.basic.scene
    this.renderer = this.basic.renderer
    this.controls = this.basic.controls
    this.camera = this.basic.camera

    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', (event) => {
      this.pointer.set(event.clientX, event.clientY);
      this.isPointerOverCanvas = event.pointerType !== 'touch';
    });
    canvas.addEventListener('pointerleave', () => {
      this.isPointerOverCanvas = false;
    });

    this.sizes = new Sizes({ dom: option.dom })

    this.sizes.$on('resize', () => {
      this.renderer.setSize(Number(this.sizes.viewport.width), Number(this.sizes.viewport.height))
      this.camera.aspect = Number(this.sizes.viewport.width) / Number(this.sizes.viewport.height)
      this.camera.updateProjectionMatrix()
    })

    this.resources = new Resources(async () => {
      await this.createEarth()
      // 开始渲染
      this.render()
    })
  }

  async createEarth() {

    // 资源加载完成，开始制作地球，注释在new Earth()类型里面
    this.earth = new Earth({
      data: Data,
      dom: this.option.dom,
      textures: this.resources.textures,
      earth: {
        radius: 50,
        rotateSpeed: 0.002,
        isRotation: true
      },
      satellite: {
        show: true,
        rotateSpeed: -0.01,
        size: 1,
        number: 2
      },
      punctuation: {
        circleColor: 0x3892ff,
        lightColumn: {
          startColor: 0xe4007f, // 起点颜色
          endColor: 0xffffff, // 终点颜色
        },
      },
      flyLine: {
        color: 0xf3ae76, // 飞线的颜色
        flyLineColor: 0xff7714, // 飞行线的颜色
        speed: 0.004, // 拖尾飞线的速度
      }
    })

    this.scene.add(this.earth.group)

    await this.earth.init()

    // 隐藏dom
    const loading = document.querySelector('#loading')
    loading.classList.add('out')

  }

  private isLocationHovered() {
    if (!this.isPointerOverCanvas) return false;

    const bounds = this.renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;

    const x = (this.pointer.x - bounds.left) / bounds.width;
    const y = (this.pointer.y - bounds.top) / bounds.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return false;

    this.locationRaycaster.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), this.camera);
    const [marker] = this.locationRaycaster.intersectObjects(this.earth.locationMarkers, false);
    if (!marker) return false;

    // Ignore locations whose hit point is behind the globe surface.
    const [surface] = this.locationRaycaster.intersectObject(this.earth.earth, false);
    return !surface || marker.distance <= surface.distance;
  }

  public render() {
    requestAnimationFrame(this.render.bind(this))
    this.controls && this.controls.update()
    this.renderer.render(this.scene, this.camera)
    this.earth.render(this.isLocationHovered())
  }
}
