export const GET_STATE_ACTION = 'YOUTUBE_COMPANION_STATE';
export const HIDE_SHORTS_KEY = 'hideShorts';
export const WATCH_TOOLS_KEY = 'watchTools';

export type CompanionPage = 'shorts' | 'watch' | 'feed' | 'other' | null;

export interface CompanionState {
  hideShorts: boolean;
  watchTools: boolean;
  page: CompanionPage;
}
