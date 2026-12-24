import { describe, expect, test } from 'vitest';
import { siteAddress, siteUrl } from './site.ts';

describe('site address', () => {
  test('the build setting wins, then the constant, else nothing', () => {
    expect(siteUrl('https://a.example/', 'https://b.example')).toBe('https://a.example');
    expect(siteUrl('', 'b.example')).toBe('https://b.example');
    expect(siteUrl('', '')).toBe('');
    expect(siteUrl('javascript:alert(1)', '')).toBe('');
  });

  test('printed on cards without the scheme, and never for a test build', () => {
    expect(siteAddress('/trial', 'fun.example.workers.dev', '')).toBe('fun.example.workers.dev/trial');
    expect(siteAddress('/trial', 'localhost:4173', 'https://set.example')).toBe('set.example/trial');
    for (const host of ['localhost', 'localhost:4173', '127.0.0.1:8787', '[::1]:80', '192.168.0.5:5173', '10.0.0.2', '']) {
      expect(siteAddress('/trial', host, '')).toBe('');
    }
    expect(siteAddress('/trial', 'anything', 'http://localhost:8787')).toBe('');
  });
});
