declare module "pdf-parse/lib/pdf-parse.js" {
  interface PdfParseOptions {
    pagerender?: (pageData: {
      getTextContent: () => Promise<{ items: { str: string }[] }>;
    }) => Promise<string>;
  }
  interface PdfParseResult {
    numpages: number;
    text: string;
  }
  function pdfParse(
    dataBuffer: Buffer,
    options?: PdfParseOptions
  ): Promise<PdfParseResult>;
  export default pdfParse;
}
