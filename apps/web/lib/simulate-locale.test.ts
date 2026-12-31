import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { simulateLocale } from './simulate-locale.ts';

describe('simulator locale catalog', () => {
  it('localizes trait, item, champion and ability data for vi and en', () => {
    const vi = simulateLocale('vi');
    const en = simulateLocale('en');
    assert.equal(vi.traitName.Arcanist, 'Pháp Sư');
    assert.equal(vi.traitDesc.Arcanist, 'Đội của bạn nhận Sức Mạnh Phép Thuật, tướng Pháp Sư nhận nhiều hơn.');
    assert.equal(vi.traitLevels.Arcanist[0]?.text, '12%, 25% cho Pháp Sư');
    assert.equal(vi.itemName['Adaptive Helm'], 'Mũ Thích Nghi');
    assert.deepEqual(vi.itemComp['Adaptive Helm'], ['Nước Mắt Nữ Thần', 'Áo Choàng Bạc']);
    assert.equal(vi.championName.Akali, 'Akali');
    assert.equal(vi.abilityName.Annie, 'Chúng Tôi LÀ NGƯỜI Châm Ngòi');
    assert.equal(vi.roles.Tank_Manaless, 'Đỡ Đòn (Không Mana)');

    assert.equal(en.traitName.Arcanist, 'Arcanist');
    assert.equal(en.itemName['Adaptive Helm'], 'Adaptive Helm');
    assert.equal(en.abilityName.Annie, 'We DID Start the Fire');
    assert.equal(en.roles.Tank_Manaless, 'Manaless Tank');
  });
});
