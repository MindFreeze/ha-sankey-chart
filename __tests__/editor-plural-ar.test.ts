import { trCount } from '../src/editor/helpers';
import '../src/localize/register-editor';

describe('trCount in Arabic', () => {
  beforeEach(() => localStorage.setItem('selectedLanguage', '"ar"'));
  afterEach(() => localStorage.removeItem('selectedLanguage'));

  it('uses the Arabic plural forms', () => {
    expect(trCount('editor.node_count', 1)).toBe('عقدة واحدة');
    expect(trCount('editor.node_count', 2)).toBe('عقدتان');
    expect(trCount('editor.node_count', 3)).toBe('3 عُقد');
    expect(trCount('editor.node_count', 11)).toBe('11 عقدة');
    expect(trCount('editor.node_count', 100)).toBe('100 عقدة');
  });
});
