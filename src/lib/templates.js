import { DAYS, MEALS } from '../constants';

export const makeEmptyMenuTpl = () => {
  const t = {};
  DAYS.forEach(d => { t[d] = {}; MEALS.forEach(m => { t[d][m] = []; }); });
  return t;
};

export const makeEmptyIngTpl = () => {
  const t = {};
  DAYS.forEach(d => { t[d] = []; });
  return t;
};

export const makeDayData = (childrenCount = 50) => ({
  childrenCount,
  step1: { status: 'pending', ingredients: [] },
  step2: { status: 'pending', meals: {} },
  step3: { status: 'pending', meals: {} },
  step4: { status: 'pending', meals: {} },
});
