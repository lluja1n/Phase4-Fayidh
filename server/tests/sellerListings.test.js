// M3 – Seller listings: create, view, edit, remove, with validation and image rules.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ORG_BUSINESS, ORG_GREEN, STUDENT_VERIFIED, TINY_PNG, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

async function validListing() {
  const categories = (await api('GET', '/api/categories')).body;
  return {
    name: 'Projector',
    categoryId: categories[0].id,
    type: 'sale',
    price: 150,
    quantity: 3,
    condition: 'Like new',
    location: 'Dammam',
    description: 'Epson projector, 3000 lumens.',
    images: [TINY_PNG],
  };
}

describe('M3 – seller listings', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('create a listing, then see it in My Listings and in Browse', async () => {
    const token = await loginAs(ORG_BUSINESS);
    const res = await api('POST', '/api/seller/listings', { token, body: await validListing() });
    assert.equal(res.status, 201);
    assert.equal(res.body.listing.status, 'available');
    const mine = (await api('GET', '/api/seller/listings', { token })).body;
    assert.ok(mine.some((l) => l.id === res.body.listing.id));
    const browse = (await api('GET', '/api/listings')).body;
    assert.ok(browse.some((l) => l.id === res.body.listing.id));
  });

  test('validation: required fields, price only for sale, quantity, images', async () => {
    const token = await loginAs(ORG_BUSINESS);
    const empty = await api('POST', '/api/seller/listings', { token, body: {} });
    assert.equal(empty.status, 400);
    for (const f of ['name', 'categoryId', 'type', 'quantity', 'condition', 'location']) assert.ok(empty.body.fields[f], f);

    const base = await validListing();
    const noPrice = await api('POST', '/api/seller/listings', { token, body: { ...base, price: '' } });
    assert.equal(noPrice.body.fields.price, 'Please enter a valid price.');
    const donation = await api('POST', '/api/seller/listings', { token, body: { ...base, type: 'donation', price: 999 } });
    assert.equal(donation.status, 201);
    assert.equal(donation.body.listing.price, null, 'donations have no price');

    const badQty = await api('POST', '/api/seller/listings', { token, body: { ...base, quantity: 1.5 } });
    assert.equal(badQty.status, 400);
    const sixImages = await api('POST', '/api/seller/listings', { token, body: { ...base, images: Array(6).fill(TINY_PNG) } });
    assert.equal(sixImages.body.fields.images, 'You can upload up to 5 images.');
    const gif = await api('POST', '/api/seller/listings', { token, body: { ...base, images: ['data:image/gif;base64,R0lGOD'] } });
    assert.equal(gif.body.fields.images, 'Images must be JPG, PNG or WEBP.');
    const unknownCategory = await api('POST', '/api/seller/listings', { token, body: { ...base, categoryId: '000000000000000000000000' } });
    assert.equal(unknownCategory.body.fields.categoryId, 'Please select a category.');
  });

  test('edit and remove own listing; other sellers cannot', async () => {
    const token = await loginAs(ORG_BUSINESS);
    const created = (await api('POST', '/api/seller/listings', { token, body: await validListing() })).body.listing;

    const other = await loginAs(ORG_GREEN);
    assert.equal((await api('PUT', `/api/seller/listings/${created.id}`, { token: other, body: { ...(await validListing()) } })).status, 403);
    assert.equal((await api('DELETE', `/api/seller/listings/${created.id}`, { token: other })).status, 403);

    const edited = await api('PUT', `/api/seller/listings/${created.id}`, { token, body: { ...(await validListing()), quantity: 10 } });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.listing.quantity, 10);

    assert.equal((await api('DELETE', `/api/seller/listings/${created.id}`, { token })).status, 200);
    const mine = (await api('GET', '/api/seller/listings', { token })).body;
    assert.ok(!mine.some((l) => l.id === created.id));
    assert.equal((await api('PUT', `/api/seller/listings/${created.id}`, { token, body: await validListing() })).status, 404);
  });

  test('only organizations can manage listings', async () => {
    assert.equal((await api('GET', '/api/seller/listings')).status, 401);
    assert.equal((await api('GET', '/api/seller/listings', { token: await loginAs(STUDENT_VERIFIED) })).status, 403);
  });
});
