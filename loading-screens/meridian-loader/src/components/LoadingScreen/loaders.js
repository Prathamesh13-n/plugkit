import MeridianSphere from './MeridianSphere.jsx'
import LatticePulse from './visuals/LatticePulse.jsx'
import SilkWaves from './visuals/SilkWaves.jsx'
import TideNumeral from './visuals/TideNumeral.jsx'

/** Every available style. Spread `props` onto <LoadingScreen />. */
export const LOADERS = [
  {
    id: 'tide',
    name: 'Tide',
    props: { brand: 'Tide', theme: 'tide', Visual: TideNumeral, showCounter: false },
  },
  {
    id: 'lattice',
    name: 'Lattice',
    props: { brand: 'Lattice', theme: 'lattice', Visual: LatticePulse },
  },
  {
    id: 'silk',
    name: 'Silk',
    props: { brand: 'Silk', theme: 'silk', Visual: SilkWaves },
  },
  {
    id: 'meridian',
    name: 'Meridian',
    props: { brand: 'Meridian', theme: 'meridian', Visual: MeridianSphere },
  },
]
