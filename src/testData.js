import { readFileSync } from 'fs';
import { join } from 'path';

export const testInputs = {
  get small() {
    return readFileSync(join('data', 'small.txt'), 'utf-8');
  },
  
  get medium() {
    return readFileSync(join('data', 'medium.txt'), 'utf-8');
  },
  
  get large() {
    return readFileSync(join('data', 'large.txt'), 'utf-8');
  },
  
  get extraLarge() {
    return readFileSync(join('data', 'extraLarge.txt'), 'utf-8');
  },
  
  get superExtraLarge() {
    return readFileSync(join('data', 'superExtraLarge.txt'), 'utf-8');
  }
};
