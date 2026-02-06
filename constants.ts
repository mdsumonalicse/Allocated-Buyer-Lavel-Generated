
import { GridConfig, LabelItem, GlobalConfig } from './types';

export const DEFAULT_GRID: GridConfig = {
  columns: 2,
  rows: 5,
  marginMm: 5,
  gapMm: 10 
};

export const DEFAULT_GLOBAL: GlobalConfig = {
  labelMode: 'buyer',
  arrowDirection: 'alternate',
  header1: "Allocated for",
  itemGroup: "Jewelry",
  fontSizeHeader: 48,
  fontSizeBuyer: 48,
  fontSizeGroup: 48,
  verticalOffset: 0,
  itemModeTopGap: 70 
};

export const SAMPLE_ITEMS: LabelItem[] = [
  { id: '1', name: 'Button' },
  { id: '2', name: 'Zippar' },
  { id: '3', name: 'CK' },
  { id: '4', name: 'Terranova' },
  { id: '5', name: 'Teddy' },
  { id: '6', name: 'W/Secret' },
  { id: '7', name: 'T/Australia' },
  { id: '8', name: 'ICA' },
  { id: '9', name: 'RIMI' },
  { id: '10', name: 'Kesko' },
  { id: '11', name: 'O/Marines' },
  { id: '12', name: 'US Polo' },
  { id: '13', name: 'George' },
  { id: '14', name: 'Gildan' },
  { id: '15', name: 'Zizzi' },
  { id: '16', name: 'Calliope' },
];

export const STICKER_ITEMS: LabelItem[] = [
  { id: 's1', name: 'Sticker-Country' },
  { id: 's2', name: 'Sticker-Hygienic' },
  { id: 's3', name: 'Sticker-Poly' },
  { id: 's4', name: 'Sticker-Price' },
  { id: 's5', name: 'Sticker-RFID' },
  { id: 's6', name: 'Sticker-Round' },
  { id: 's7', name: 'Sticker-SIOS' },
  { id: 's8', name: 'Sticker-Size' },
  { id: 's9', name: 'Sticker-UPC' },
  { id: 's10', name: 'Sticker Hologram' },
  { id: 's11', name: 'Sticker-Carton' },
  { id: 's12', name: 'Sticker-Kit' },
  { id: 's13', name: 'Sticker-Quantity' },
  { id: 's14', name: 'Sticker-Sabu' },
  { id: 's15', name: 'Tag-Joker' },
  { id: 's16', name: 'Sticker' },
];
