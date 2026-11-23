import type { ComponentProps } from 'react'
import { expectTypeOf, test } from 'vitest'

import type { Button } from './components/ui'
import type { ButtonProps } from './components/ui/contract/button'

test('a runtime button exposes exactly the shared props', () => {
  expectTypeOf<ComponentProps<typeof Button>>().toEqualTypeOf<ButtonProps>()
})
