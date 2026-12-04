import type {
  CSSProperties,
  ExtractDefaultPropTypes,
  ExtractPropTypes,
  ExtractPublicPropTypes as ExtractVuePropTypes,
  HTMLAttributes,
  PropType,
  Ref,
  SlotsType,
  VNode,
  VNodeChild
} from 'vue'
import type { ThemeProps } from '../../_mixins'
import type { ExtractPublicPropTypes, MaybeArray } from '../../_utils'
import type { CardTheme, CardThemeOverrides } from '../styles'
import type { CardSize } from './public-types'
import { getPadding } from 'seemly'
import { computed, defineComponent, h, unref, useSlots } from 'vue'
import { NBaseClose, NScrollbar } from '../../_internal'
import { useConfig, useTheme, useThemeClass } from '../../_mixins'
import { useRtl } from '../../_mixins/use-rtl'
import { call, createKey, keysOf, resolveWrappedSlot } from '../../_utils'
import { ensureValidVNode } from '../../_utils/vue/resolve-slot'
import { cardLight } from '../styles'
import style from './styles/index.cssr'

export interface CardSegmented {
  content?: boolean | 'soft'
  footer?: boolean | 'soft'
  action?: boolean | 'soft'
}

export const cardBaseProps = {
  title: [String, Function] as PropType<string | (() => VNodeChild)>,
  contentClass: String,
  contentStyle: [Object, String] as PropType<CSSProperties | string>,
  contentScrollable: Boolean,
  headerClass: String,
  headerStyle: [Object, String] as PropType<CSSProperties | string>,
  headerExtraClass: String,
  headerExtraStyle: [Object, String] as PropType<CSSProperties | string>,
  footerClass: String,
  footerStyle: [Object, String] as PropType<CSSProperties | string>,
  embedded: Boolean,
  segmented: {
    type: [Boolean, Object] as PropType<boolean | CardSegmented>,
    default: false
  },
  size: String as PropType<CardSize>,
  bordered: {
    type: Boolean,
    default: true
  },
  closable: Boolean,
  hoverable: Boolean,
  role: String,
  onClose: [Function, Array] as PropType<MaybeArray<() => void>>,
  tag: {
    type: String as PropType<keyof HTMLElementTagNameMap>,
    default: 'div'
  },
  cover: Function as PropType<() => VNodeChild>,
  content: [String, Function] as PropType<string | (() => VNodeChild)>,
  footer: Function as PropType<() => VNodeChild>,
  action: Function as PropType<() => VNodeChild>,
  headerExtra: Function as PropType<() => VNodeChild>,
  closeFocusable: Boolean
} as const

export const cardBasePropKeys = keysOf(cardBaseProps)

export const cardProps = {
  ...(useTheme.props as ThemeProps<CardTheme, CardThemeOverrides>),
  ...cardBaseProps
}

type TypeofCardProps = typeof cardProps
export type CardProps = ExtractPublicPropTypes<TypeofCardProps>
export interface CardSlots {
  default?: () => VNode[]
  cover?: () => VNode[]
  header?: () => VNode[]
  'header-extra'?: () => VNode[]
  footer?: () => VNode[]
  action?: () => VNode[]
}

export default defineComponent(
  (
    props_: ExtractVuePropTypes<TypeofCardProps>
      & Partial<Omit<HTMLAttributes, keyof TypeofCardProps>>
  ) => {
    const props = props_ as ExtractPropTypes<TypeofCardProps>
      & ExtractDefaultPropTypes<TypeofCardProps>

    const handleCloseClick = (): void => {
      const { onClose } = props
      if (onClose) {
        call(onClose)
      }
    }
    const {
      inlineThemeDisabled,
      mergedClsPrefixRef,
      mergedRtlRef,
      mergedComponentPropsRef
    } = useConfig(props)
    const themeRef = useTheme(
      'Card',
      '-card',
      style,
      cardLight,
      props,
      mergedClsPrefixRef
    )
    const rtlEnabledRef = useRtl('Card', mergedRtlRef, mergedClsPrefixRef)
    const mergedSizeRef = computed(() => {
      return (
        props.size || mergedComponentPropsRef?.value?.Card?.size || 'medium'
      )
    })
    const cssVarsRef = computed(() => {
      const mergedSize = mergedSizeRef.value
      const {
        self: {
          color,
          colorModal,
          colorTarget,
          textColor,
          titleTextColor,
          titleFontWeight,
          borderColor,
          actionColor,
          borderRadius,
          lineHeight,
          closeIconColor,
          closeIconColorHover,
          closeIconColorPressed,
          closeColorHover,
          closeColorPressed,
          closeBorderRadius,
          closeIconSize,
          closeSize,
          boxShadow,
          colorPopover,
          colorEmbedded,
          colorEmbeddedModal,
          colorEmbeddedPopover,
          [createKey('padding', mergedSize)]: padding,
          [createKey('fontSize', mergedSize)]: fontSize,
          [createKey('titleFontSize', mergedSize)]: titleFontSize
        },
        common: { cubicBezierEaseInOut }
      } = themeRef.value
      const {
        top: paddingTop,
        left: paddingLeft,
        bottom: paddingBottom
      } = getPadding(padding)
      return {
        '--n-bezier': cubicBezierEaseInOut,
        '--n-border-radius': borderRadius,
        '--n-color': color,
        '--n-color-modal': colorModal,
        '--n-color-popover': colorPopover,
        '--n-color-embedded': colorEmbedded,
        '--n-color-embedded-modal': colorEmbeddedModal,
        '--n-color-embedded-popover': colorEmbeddedPopover,
        '--n-color-target': colorTarget,
        '--n-text-color': textColor,
        '--n-line-height': lineHeight,
        '--n-action-color': actionColor,
        '--n-title-text-color': titleTextColor,
        '--n-title-font-weight': titleFontWeight,
        '--n-close-icon-color': closeIconColor,
        '--n-close-icon-color-hover': closeIconColorHover,
        '--n-close-icon-color-pressed': closeIconColorPressed,
        '--n-close-color-hover': closeColorHover,
        '--n-close-color-pressed': closeColorPressed,
        '--n-border-color': borderColor,
        '--n-box-shadow': boxShadow,
        // size
        '--n-padding-top': paddingTop,
        '--n-padding-bottom': paddingBottom,
        '--n-padding-left': paddingLeft,
        '--n-font-size': fontSize,
        '--n-title-font-size': titleFontSize,
        '--n-close-size': closeSize,
        '--n-close-icon-size': closeIconSize,
        '--n-close-border-radius': closeBorderRadius
      }
    })
    const themeClassHandle = inlineThemeDisabled
      ? useThemeClass(
          'card',
          computed(() => {
            return mergedSizeRef.value[0]
          }),
          cssVarsRef,
          props
        )
      : undefined
    const $slots = useSlots() as CardSlots
    return () => {
      themeClassHandle?.onRender?.()
      const { segmented, bordered, hoverable, embedded, tag: Component } = props
      const mergedClsPrefix = mergedClsPrefixRef.value
      const rtlEnabled = unref(rtlEnabledRef)
      const cssVars = inlineThemeDisabled
        ? undefined
        : (cssVarsRef as Ref<CSSProperties>).value
      return (
        <Component
          class={[
            `${mergedClsPrefixRef.value}-card`,
            themeClassHandle?.themeClass?.value,
            embedded && `${mergedClsPrefix}-card--embedded`,
            {
              [`${mergedClsPrefix}-card--rtl`]: rtlEnabled,
              [`${mergedClsPrefix}-card--content-scrollable`]:
                props.contentScrollable,
              [`${mergedClsPrefix}-card--content${
                typeof segmented !== 'boolean' && segmented.content === 'soft'
                  ? '-soft'
                  : ''
              }-segmented`]:
                segmented === true
                || (segmented !== false && segmented.content),
              [`${mergedClsPrefix}-card--footer${
                typeof segmented !== 'boolean' && segmented.footer === 'soft'
                  ? '-soft'
                  : ''
              }-segmented`]:
                segmented === true || (segmented !== false && segmented.footer),
              [`${mergedClsPrefix}-card--action-segmented`]:
                segmented === true || (segmented !== false && segmented.action),
              [`${mergedClsPrefix}-card--bordered`]: bordered,
              [`${mergedClsPrefix}-card--hoverable`]: hoverable
            }
          ]}
          style={cssVars as CSSProperties}
          role={props.role}
        >
          {resolveWrappedSlot($slots.cover, (children) => {
            const mergedChildren = props.cover
              ? ensureValidVNode([props.cover()])
              : children
            return (
              mergedChildren && (
                <div class={`${mergedClsPrefix}-card-cover`} role="none">
                  {mergedChildren}
                </div>
              )
            )
          })}
          {resolveWrappedSlot($slots.header, (children) => {
            const { title } = props
            const mergedChildren = title
              ? ensureValidVNode(
                  typeof title === 'function' ? [title()] : [title]
                )
              : children
            return mergedChildren || props.closable ? (
              <div
                class={[`${mergedClsPrefix}-card-header`, props.headerClass]}
                style={props.headerStyle}
                role="heading"
              >
                <div
                  class={`${mergedClsPrefix}-card-header__main`}
                  role="heading"
                >
                  {mergedChildren}
                </div>
                {resolveWrappedSlot($slots['header-extra'], (children) => {
                  const mergedChildren = props.headerExtra
                    ? ensureValidVNode([props.headerExtra()])
                    : children
                  return (
                    mergedChildren && (
                      <div
                        class={[
                          `${mergedClsPrefix}-card-header__extra`,
                          props.headerExtraClass
                        ]}
                        style={props.headerExtraStyle}
                      >
                        {mergedChildren}
                      </div>
                    )
                  )
                })}
                {props.closable && (
                  <NBaseClose
                    clsPrefix={mergedClsPrefix}
                    class={`${mergedClsPrefix}-card-header__close`}
                    onClick={handleCloseClick}
                    focusable={props.closeFocusable}
                    absolute
                  />
                )}
              </div>
            ) : null
          })}
          {resolveWrappedSlot($slots.default, (children) => {
            const { content } = props
            const mergedChildren = content
              ? ensureValidVNode(
                  typeof content === 'function' ? [content()] : [content]
                )
              : children
            return mergedChildren ? (
              props.contentScrollable ? (
                <NScrollbar
                  class={`${mergedClsPrefix}-card__content-scrollbar`}
                  contentClass={[
                    `${mergedClsPrefix}-card-content`,
                    props.contentClass
                  ]}
                  contentStyle={props.contentStyle}
                >
                  {{ default: () => mergedChildren }}
                </NScrollbar>
              ) : (
                <div
                  class={[
                    `${mergedClsPrefix}-card-content`,
                    props.contentClass
                  ]}
                  style={props.contentStyle}
                  role="none"
                >
                  {mergedChildren}
                </div>
              )
            ) : null
          })}
          {resolveWrappedSlot($slots.footer, (children) => {
            const mergedChildren = props.footer
              ? ensureValidVNode([props.footer()])
              : children
            return (
              mergedChildren && (
                <div
                  class={[`${mergedClsPrefix}-card__footer`, props.footerClass]}
                  style={props.footerStyle}
                  role="none"
                >
                  {mergedChildren}
                </div>
              )
            )
          })}
          {resolveWrappedSlot($slots.action, (children) => {
            const mergedChildren = props.action
              ? ensureValidVNode([props.action()])
              : children
            return (
              mergedChildren && (
                <div class={`${mergedClsPrefix}-card__action`} role="none">
                  {mergedChildren}
                </div>
              )
            )
          })}
        </Component>
      )
    }
  },
  {
    name: 'Card',
    props: cardProps,
    slots: Object as SlotsType<CardSlots>
  }
)
