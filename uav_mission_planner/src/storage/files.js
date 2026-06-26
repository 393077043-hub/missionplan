export function serializeJsonFile(value) {
  return JSON.stringify(value, null, 2);
}

export function parseJsonText(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON file: ${error.message}`);
  }
}

export function downloadTextFile(fileName, text) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export async function readFileAsText(file) {
  return file.text();
}
