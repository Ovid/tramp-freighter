// Inside a describe: the setup file's own afterAll starts alongside a
// top-level one, so output from a top-level afterAll is not caught.
describe('suite', () => {
  afterAll(() => {
    console.error('after the last test');
  });
  it('passes on its own', () => {});
});
