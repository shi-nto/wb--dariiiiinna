import { lazy } from 'react';

const PlaceList = lazy(() => import('./PlaceList'));
const PlaceForm = lazy(() => import('./PlaceForm'));

export { PlaceList, PlaceForm };
