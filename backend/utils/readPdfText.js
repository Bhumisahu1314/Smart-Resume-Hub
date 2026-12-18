const { PDFParse } = require("pdf-parse");

async function readPdfText(buffer) {
    const parser = new PDFParse({
        data: new Uint8Array(buffer)
    });

    try {
        const result = await parser.getText();
        return result.text;
    } finally {
        await parser.destroy();
    }
}

module.exports = readPdfText;