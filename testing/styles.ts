import type { AvatarProps } from '../registry/ui/contract/avatar'
import type { ButtonLinkProps, ButtonProps } from '../registry/ui/contract/button'
import type {
  ConfirmDialogProps,
  DialogBodyProps,
  DialogFooterProps,
  DialogProps,
} from '../registry/ui/contract/dialog'
import type { FieldProps } from '../registry/ui/contract/field'
import type { InputProps } from '../registry/ui/contract/input'
import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from '../registry/ui/contract/menu'
import type { PopoverProps } from '../registry/ui/contract/popover'
import type { UiProviderProps } from '../registry/ui/contract/provider'
import type { SegmentedProps } from '../registry/ui/contract/segmented'
import type { SelectProps } from '../registry/ui/contract/select'
import type { SkeletonProps } from '../registry/ui/contract/skeleton'
import type { SwitchProps } from '../registry/ui/contract/switch'
import type { TooltipProps } from '../registry/ui/contract/tooltip'
import { Avatar as LaperAvatar } from '../registry/ui/laper/avatar'
import { Button as LaperButton, ButtonLink as LaperButtonLink } from '../registry/ui/laper/button'
import {
  ConfirmDialog as LaperConfirmDialog,
  Dialog as LaperDialog,
  DialogBody as LaperDialogBody,
  DialogFooter as LaperDialogFooter,
} from '../registry/ui/laper/dialog'
import { Field as LaperField } from '../registry/ui/laper/field'
import { Input as LaperInput } from '../registry/ui/laper/input'
import {
  Menu as LaperMenu,
  MenuItem as LaperMenuItem,
  MenuLink as LaperMenuLink,
  MenuSeparator as LaperMenuSeparator,
} from '../registry/ui/laper/menu'
import { Popover as LaperPopover } from '../registry/ui/laper/popover'
import { UiProvider as LaperUiProvider } from '../registry/ui/laper/provider'
import { Segmented as LaperSegmented } from '../registry/ui/laper/segmented'
import { Select as LaperSelect } from '../registry/ui/laper/select'
import { Skeleton as LaperSkeleton } from '../registry/ui/laper/skeleton'
import { Switch as LaperSwitch } from '../registry/ui/laper/switch'
import { Tooltip as LaperTooltip } from '../registry/ui/laper/tooltip'
import { Avatar as WrenAvatar } from '../registry/ui/wren/avatar'
import { Button as WrenButton, ButtonLink as WrenButtonLink } from '../registry/ui/wren/button'
import {
  ConfirmDialog as WrenConfirmDialog,
  Dialog as WrenDialog,
  DialogBody as WrenDialogBody,
  DialogFooter as WrenDialogFooter,
} from '../registry/ui/wren/dialog'
import { Field as WrenField } from '../registry/ui/wren/field'
import { Input as WrenInput } from '../registry/ui/wren/input'
import {
  Menu as WrenMenu,
  MenuItem as WrenMenuItem,
  MenuLink as WrenMenuLink,
  MenuSeparator as WrenMenuSeparator,
} from '../registry/ui/wren/menu'
import { Popover as WrenPopover } from '../registry/ui/wren/popover'
import { UiProvider as WrenUiProvider } from '../registry/ui/wren/provider'
import { Segmented as WrenSegmented } from '../registry/ui/wren/segmented'
import { Select as WrenSelect } from '../registry/ui/wren/select'
import { Skeleton as WrenSkeleton } from '../registry/ui/wren/skeleton'
import { Switch as WrenSwitch } from '../registry/ui/wren/switch'
import { Tooltip as WrenTooltip } from '../registry/ui/wren/tooltip'

// Every style, by what it gives for the contract. A style is held to it twice: here by its
// types, and by the tests beside the contract (registry/ui/contract/*.test.tsx), which run
// once for each style listed here. The build refuses a style that is not (scripts/registry.ts).

/** The contract: what each of its components takes. */
interface Contract {
  Avatar: AvatarProps
  Button: ButtonProps
  ButtonLink: ButtonLinkProps
  ConfirmDialog: ConfirmDialogProps
  Dialog: DialogProps
  DialogBody: DialogBodyProps
  DialogFooter: DialogFooterProps
  Field: FieldProps
  Input: InputProps
  Menu: MenuProps
  MenuItem: MenuItemProps
  MenuLink: MenuLinkProps
  MenuSeparator: MenuSeparatorProps
  Popover: PopoverProps
  Segmented: SegmentedProps
  /** Held to its widest values, so a style's Select takes an option standing for none. */
  Select: SelectProps<string | null>
  Skeleton: SkeletonProps
  Switch: SwitchProps
  Tooltip: TooltipProps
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
  laper: style({
    Avatar: LaperAvatar,
    Button: LaperButton,
    ButtonLink: LaperButtonLink,
    ConfirmDialog: LaperConfirmDialog,
    Dialog: LaperDialog,
    DialogBody: LaperDialogBody,
    DialogFooter: LaperDialogFooter,
    Field: LaperField,
    Input: LaperInput,
    Menu: LaperMenu,
    MenuItem: LaperMenuItem,
    MenuLink: LaperMenuLink,
    MenuSeparator: LaperMenuSeparator,
    Popover: LaperPopover,
    Segmented: LaperSegmented,
    Select: LaperSelect,
    Skeleton: LaperSkeleton,
    Switch: LaperSwitch,
    Tooltip: LaperTooltip,
    UiProvider: LaperUiProvider,
  }),
  wren: style({
    Avatar: WrenAvatar,
    Button: WrenButton,
    ButtonLink: WrenButtonLink,
    ConfirmDialog: WrenConfirmDialog,
    Dialog: WrenDialog,
    DialogBody: WrenDialogBody,
    DialogFooter: WrenDialogFooter,
    Field: WrenField,
    Input: WrenInput,
    Menu: WrenMenu,
    MenuItem: WrenMenuItem,
    MenuLink: WrenMenuLink,
    MenuSeparator: WrenMenuSeparator,
    Popover: WrenPopover,
    Segmented: WrenSegmented,
    Select: WrenSelect,
    Skeleton: WrenSkeleton,
    Switch: WrenSwitch,
    Tooltip: WrenTooltip,
    UiProvider: WrenUiProvider,
  }),
}

/** The styles as a test's cases: each one's name, then what it gives. */
export const EACH_STYLE = Object.entries(STYLES)
