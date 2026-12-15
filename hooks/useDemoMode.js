import { useSyncExternalStore } from 'react'

import { getDemoReason, subscribeDemo } from '../util/demo/mode'

export default function useDemoMode() {
  return useSyncExternalStore(subscribeDemo, getDemoReason, () => null)
}
