import type { ButtonLinkProps, ButtonProps } from '../registry/ui/contract/button'
import type { UiProviderProps } from '../registry/ui/contract/provider'
import type { SwitchProps } from '../registry/ui/contract/switch'
import { Button as LaperButton, ButtonLink as LaperButtonLink } from '../registry/ui/laper/button'
import { UiProvider as LaperUiProvider } from '../registry/ui/laper/provider'
import { Switch as LaperSwitch } from '../registry/ui/laper/switch'
import { Button as WrenButton, ButtonLink as WrenButtonLink } from '../registry/ui/wren/button'
import { UiProvider as WrenUiProvider } from '../registry/ui/wren/provider'
import { Switch as WrenSwitch } from '../registry/ui/wren/switch'

// Every style, by what it gives for the contract. A style is held to it twice: here by its
// types, and by the tests beside the contract (registry/ui/contract/*.test.tsx), which run
// once for each style listed here. The build refuses a style that is not (scripts/registry.ts).

/** The contract: what each of its components takes. */
interface Contract {
  Button: ButtonProps
  ButtonLink: ButtonLinkProps
  Switch: SwitchProps
  UiProvider: UiProviderProps
}

/** What a style gives: a component to each of the contract's, to which all the contract says can be passed. */
export type Style = { [Name in keyof Contract]: React.ComponentType<Contract[Name]> }

/**
 * That a component can be passed the contract's props does not say it takes them: one that
 * took none would be passed them all the same. So each must also name every prop the contract
 * names, and a style is given here as its components, which fit only if none of them leaves
 * one out. What a style takes beyond the contract is its own.
 */
type Conforming<Given extends Style> = {
  [Name in keyof Contract]: Exclude<keyof Contract[Name], keyof React.ComponentProps<Given[Name]>> extends never
    ? Given[Name]
    : { leavesOut: Exclude<keyof Contract[Name], keyof React.ComponentProps<Given[Name]>> }
}

const style = <Given extends Style>(given: Given & Conforming<Given>): Style => given

export const STYLES: Record<string, Style> = {
  laper: style({ Button: LaperButton, ButtonLink: LaperButtonLink, Switch: LaperSwitch, UiProvider: LaperUiProvider }),
  wren: style({ Button: WrenButton, ButtonLink: WrenButtonLink, Switch: WrenSwitch, UiProvider: WrenUiProvider }),
}

/** The styles as a test's cases: each one's name, then what it gives. */
export const EACH_STYLE = Object.entries(STYLES)
