
export interface LabelItem {
  id: string;
  name: string;
}

export interface GridConfig {
  columns: number;
  rows: number;
  marginMm: number;
  gapMm: number;
}

export type LabelMode = 'buyer' | 'item';
export type ArrowDirection = 'left' | 'right' | 'alternate';

export interface GlobalConfig {
  labelMode: LabelMode;
  arrowDirection: ArrowDirection;
  header1: string;
  itemGroup: string;
  fontSizeHeader: number;
  fontSizeBuyer: number;
  fontSizeGroup: number;
  verticalOffset: number;
  itemModeTopGap: number; // New property for hanging space
}
