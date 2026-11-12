import type {OpeningWorld} from '../world';
import {K8} from './K8/K8';
import {K1} from './K1/K1';
import {K2} from './K2/K2';
import {K3} from './K3/K3';
import {K4} from './K4/K4';
import {DC} from './DC/DC';
import {K7} from './K7/K7';

// T12-T14 add one import and one entry here. Shell, scripts and Root stay unchanged.
export const worlds: Record<string, OpeningWorld> = {K8, K1, K2, K3, K4, DC, K7};
