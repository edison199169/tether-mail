import type { BlockDefinition, BlockRegistry, MailForgePlugin } from './types';

export function createRegistry(initial: BlockDefinition[] = []): BlockRegistry {
  const blocks = new Map<string, BlockDefinition>();

  const registry: BlockRegistry = {
    register(definition) {
      if (!definition?.type) throw new Error('[MailForge] BlockDefinition.type is required');
      blocks.set(definition.type, definition);
    },
    get(type) {
      return blocks.get(type);
    },
    list() {
      return [...blocks.values()];
    },
    has(type) {
      return blocks.has(type);
    },
    use(plugin: MailForgePlugin) {
      plugin.install?.(registry);
      plugin.blocks?.forEach((b) => registry.register(b));
    }
  };

  initial.forEach((b) => registry.register(b));
  return registry;
}
