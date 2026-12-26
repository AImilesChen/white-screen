'use client';

import { useState } from 'react';

export default function CheekExample() {
  const [side, setSide] = useState('left');
  return <figure>
    <figcaption><label htmlFor="shadow-side">Which cheek is darker?</label>{' '}
      <select id="shadow-side" className="ss-secondary" value={side} onChange={event => setSide(event.target.value)}>
        <option value="left">My left cheek</option>
        <option value="right">My right cheek</option>
      </select>
    </figcaption>
    <p aria-live="polite">Put the second screen just to your {side} of the camera, facing your {side} cheek. Use your own {side} side even if the preview is mirrored.</p>
  </figure>;
}
