/**
 * tether-mail-vue —— MailForge 的 Vue 3 适配
 *
 * 用法：
 *   app.use(MailForgeVue, { plugins: [ecommercePlugin] })
 *   <MailEmail :document="doc" :data="data" iframe />
 *   <MailBlock type="hero" :props="props" />
 *
 * 也可单独导入 MailEmail / MailBlock 组件，或使用 renderEmail SSR 函数。
 */
import { defineComponent, h, computed, inject, type App, type Plugin, type PropType } from 'vue';
import {
  renderDocument,
  renderBlock,
  createRegistry,
  builtinBlocks,
  type BlockRegistry,
  type EmailDocument,
  type EmailTheme,
  type MailForgePlugin,
  type RenderOptions
} from 'tether-mail-core';

export const MAILFORGE_KEY = Symbol('mailforge-registry');

export interface MailForgeVueOptions {
  plugins?: MailForgePlugin[];
  registry?: BlockRegistry;
}

export function createMailForge(options: MailForgeVueOptions = {}) {
  const registry = options.registry ?? createRegistry(builtinBlocks);
  options.plugins?.forEach((p) => registry.use(p));
  return {
    registry,
    install(app: App) {
      app.provide(MAILFORGE_KEY, registry);
      app.component('MailEmail', MailEmail);
      app.component('MailBlock', MailBlock);
    }
  };
}

/** SSR / 纯函数渲染完整邮件 */
export function renderEmail(document: EmailDocument, options?: RenderOptions, registry?: BlockRegistry) {
  return renderDocument(document, options, registry);
}

function resolveRegistry(prop?: BlockRegistry, injected?: BlockRegistry): BlockRegistry {
  if (prop) return prop;
  if (injected) return injected;
  return createRegistry(builtinBlocks);
}

/** 完整邮件组件：iframe 沙箱预览 或 内联渲染 */
export const MailEmail = defineComponent({
  name: 'MailEmail',
  props: {
    document: { type: Object as PropType<EmailDocument>, required: true },
    data: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
    options: { type: Object as PropType<RenderOptions>, default: () => ({}) },
    registry: { type: Object as PropType<BlockRegistry>, default: undefined },
    plugins: { type: Array as PropType<MailForgePlugin[]>, default: () => [] },
    iframe: { type: Boolean, default: false },
    title: { type: String, default: '' }
  },
  setup(props) {
    const injected = inject<BlockRegistry | undefined>(MAILFORGE_KEY, undefined);
    const registry = computed(() => {
      if (props.registry) return props.registry;
      const r = resolveRegistry(undefined, injected);
      props.plugins.forEach((p) => r.use(p));
      return r;
    });

    const result = computed(() =>
      renderDocument(
        props.document,
        { ...props.options, data: { ...(props.options.data ?? {}), ...props.data } },
        registry.value
      )
    );

    return () => {
      if (props.iframe) {
        return h('iframe', {
          title: props.title || result.value.subject,
          srcdoc: result.value.html,
          sandbox: '',
          style: { width: '100%', border: '0', minHeight: '600px' }
        });
      }
      return h('div', { innerHTML: result.value.html });
    };
  }
});

/** 单个邮件块组件 */
export const MailBlock = defineComponent({
  name: 'MailBlock',
  props: {
    type: { type: String, required: true },
    blockProps: { type: Object as PropType<Record<string, any>>, default: () => ({}) },
    theme: { type: Object as PropType<EmailTheme>, default: undefined },
    data: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
    registry: { type: Object as PropType<BlockRegistry>, default: undefined }
  },
  setup(props) {
    const injected = inject<BlockRegistry | undefined>(MAILFORGE_KEY, undefined);
    const html = computed(() =>
      renderBlock(
        props.type,
        props.blockProps,
        (props.theme ?? ({} as EmailTheme)),
        props.data,
        resolveRegistry(props.registry, injected)
      )
    );
    return () =>
      h('table', {
        role: 'presentation',
        width: '100%',
        cellpadding: 0,
        cellspacing: 0,
        border: 0,
        innerHTML: html.value
      });
  }
});

export const MailForgeVue: Plugin = {
  install(app: App, options?: MailForgeVueOptions) {
    createMailForge(options ?? {}).install(app);
  }
};

export * from 'tether-mail-core';
export default MailForgeVue;
