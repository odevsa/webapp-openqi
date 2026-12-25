import { mount } from 'svelte';
import type { BlindItem } from './blind-item.ts';
import Sheet from './Sheet.svelte';
import './review.css';

const response = await fetch('/api/items');
const items = (await response.json()) as BlindItem[];
mount(Sheet, { target: document.querySelector('#app')!, props: { items } });
await document.fonts.ready;
document.body.dataset.ready = '';
