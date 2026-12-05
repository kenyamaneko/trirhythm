/** 端末でページを開く */
export interface LinkOpener {
  openUrl(url: string): Promise<void>;
}
