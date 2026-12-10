export interface DocumentSection {
  id: string;
  title: string;
  paragraphs: readonly string[];
  listItems?: readonly string[];
}

export interface DocumentContent {
  title: string;
  lastUpdated: string;
  introduction: string;
  sections: readonly DocumentSection[];
  contactName: string;
  contactEmail: string;
}
