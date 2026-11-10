import fixtures from '../data/puzzles.proposed.json' with {type:'json'};
import {mountMinigame as rawPractice} from '../sudoku.mjs';
import {validateHostResult as validatePractice} from '../logic/session.mjs';
import {SUDOKU_CHALLENGE} from './sudoku-challenge.mjs';
import {mountSudokuChallenge,validateSudokuChallengeResult} from './sudoku-challenge-ui.mjs';
import {createCourse} from './course.mjs';
export const sudokuCourse=createCourse({id:'sudoku-course/1',practice:fixtures.puzzles.find(p=>p.puzzleId==='kanghee-ring-001'),challenge:SUDOKU_CHALLENGE,mountPractice:(host,options,done)=>rawPractice(host,{...options,videoLesson:true},done),mountChallenge:mountSudokuChallenge,validatePractice,validateChallenge:validateSudokuChallengeResult});
export const mountMinigame=sudokuCourse.mount;
export const validateHostResult=sudokuCourse.validate;
