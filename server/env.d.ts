/** The bindings of wrangler.jsonc. A game with its own Durable Object adds its line here. */
interface Env {
  TALLY: DurableObjectNamespace<import('./index').Tally>;
  BOMB: DurableObjectNamespace;
  SKY: DurableObjectNamespace;
  WREATH: DurableObjectNamespace<import('./index').Wreath>;
}
