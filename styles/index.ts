import type { Contract, Style } from '../registry/ui/contract/components'
import * as cromma from './cromma'
import * as laper from './laper'
import * as laper2 from './laper2'
import * as wren from './wren'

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

const style = <Given extends Style>(
  given: Given & Conforming<Given> & Record<Exclude<keyof Given, keyof Style>, never>,
): Style => given

export const STYLES = { cromma: style(cromma), laper: style(laper), laper2: style(laper2), wren: style(wren) }
