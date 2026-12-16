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
import schedules from '../../data/schedules'

export interface LocationSummary {
  count: number;
  date: string | null;
}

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
  private highlightedLocations: ReadonlySet<string> | null = null;
  private locationSummaries: ReadonlyMap<string, LocationSummary> = new Map();
  private pendingFocusLocation: string | null = null;

  public setHighlightedLocations(locations: ReadonlySet<string> | null) {
    this.highlightedLocations = locations;
    this.earth?.setHighlightedLocations(locations);
  }

  public setLocationSummaries(summaries: ReadonlyMap<string, LocationSummary>) {
    this.locationSummaries = summaries;
    this.earth?.setLocationSummaries(summaries);
  }

  public focusLocation(name: string) {
    this.pendingFocusLocation = name;
    this.focusPendingLocation();
  }

  private focusPendingLocation() {
    if (!this.pendingFocusLocation || !this.earth) return;
    const name = this.pendingFocusLocation;
    const schedule = schedules.find((item) => item.type !== 'livestream' && item.city === name)
      ?? schedules.find((item) => item.type !== 'livestream' && item.country === name);
    const location = Data.flatMap(({ startArray, endArray }) => [startArray, ...endArray])
      .find((item) => item.name === name);
    const longitude = schedule?.type !== 'livestream' && schedule
      ? schedule.lng
      : location?.E;

    if (longitude !== undefined) this.earth.focusLongitude(longitude);
    this.pendingFocusLocation = null;
  }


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
    let press: { id: number; x: number; y: number } | undefined;
    canvas.addEventListener('pointerdown', (event) => {
      if (event.isPrimary && event.button === 0) {
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      this.pointer.set(event.clientX, event.clientY);
      this.isPointerOverCanvas = event.pointerType !== 'touch';
      if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 5) {
        press = undefined;
      }
    });
    canvas.addEventListener('pointerleave', () => {
      this.isPointerOverCanvas = false;
    });
    canvas.addEventListener('pointercancel', () => {
      press = undefined;
    });
    canvas.addEventListener('pointerup', (event) => {
      if (!press || press.id !== event.pointerId) return;
      const isClick = Math.hypot(event.clientX - press.x, event.clientY - press.y) <= 5;
      press = undefined;
      if (!isClick || !option.onLocationSelect) return;
      const name = this.getLocationAt(event.clientX, event.clientY);
      if (name) option.onLocationSelect(name);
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
    const knownLocations = new Set(Data.flatMap(({ startArray, endArray }) =>
      [startArray.name, ...endArray.map(({ name }) => name)]
    ));
    const data = [...Data];
    const onlinePlatforms = new Set<string>();
    for (const schedule of schedules) {
      if (schedule.type === 'livestream') {
        onlinePlatforms.add(schedule.platform);
        continue;
      }
      const { city, lng, lat } = schedule;
      if (knownLocations.has(city)) continue;
      knownLocations.add(city);
      data.push({ startArray: { name: city, E: lng, N: lat }, endArray: [] });
    }

    // 资源加载完成，开始制作地球，注释在new Earth()类型里面
    this.earth = new Earth({
      data,
      onlinePlatforms: [...onlinePlatforms],
      dom: this.option.dom,
      textures: this.resources.textures,
      earth: {
        radius: 50,
        rotateSpeed: 0.001,
        isRotation: true
      },
      satellite: {
        show: true,
        rotateSpeed: -0.003,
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
    })

    this.scene.add(this.earth.group)

    await this.earth.init()
    this.earth.setHighlightedLocations(this.highlightedLocations);
    this.earth.setLocationSummaries(this.locationSummaries);
    this.focusPendingLocation();

    // 隐藏dom
    const loading = document.querySelector('#loading')
    loading.classList.add('out')

  }

  private getLocationAt(clientX: number, clientY: number): string | undefined {
    if (!this.earth?.earth) return;

    const bounds = this.renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = (clientX - bounds.left) / bounds.width;
    const y = (clientY - bounds.top) / bounds.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;

    this.locationRaycaster.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), this.camera);
    const [marker] = this.locationRaycaster.intersectObjects(this.earth.locationMarkers, false)
      .filter(({ object }) => object.visible);
    if (!marker) return;

    // Ignore locations whose hit point is behind the globe surface.
    const [surface] = this.locationRaycaster.intersectObject(this.earth.earth, false);
    if (!surface || marker.distance <= surface.distance) return marker.object.userData.locationName;
  }

  public render() {
    requestAnimationFrame(this.render.bind(this))
    this.controls && this.controls.update()
    this.renderer.render(this.scene, this.camera)
    const location = this.isPointerOverCanvas ? this.getLocationAt(this.pointer.x, this.pointer.y) : undefined;
    const canvas = this.renderer.domElement;
    const cursor = location ? 'pointer' : '';
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
    this.earth.render(location)
  }
}
