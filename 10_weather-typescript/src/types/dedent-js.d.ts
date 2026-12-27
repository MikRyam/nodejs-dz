declare module 'dedent-js' {
  type Dedent = (strings: TemplateStringsArray | string, ...values: unknown[]) => string;

  const dedent: Dedent;

  export default dedent;
}
