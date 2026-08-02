export function parseMpesaMessage(text: string) {
  const amountMatch = text.match(/Ksh?\s?([\d,]+\.?\d*)/i);
  const merchantMatch = text.match(/paid to ([A-Za-z0-9\s]+?)(?:\s+for|\.|$)/i);
  const itemMatch = text.match(/for\s+([A-Za-z0-9\s]+?)\.\s/i);
  const balanceMatch = text.match(/balance\s+(?:is\s+)?Ksh?\s?([\d,]+\.?\d*)/i);
  const codeMatch = text.match(/^([A-Z0-9]{10})\s/);

  return {
    amount: amountMatch ? amountMatch[1].replace(/,/g, "") : "",
    counterparty: merchantMatch ? merchantMatch[1].trim() : "",
    item: itemMatch ? itemMatch[1].trim() : "",
    balance: balanceMatch ? balanceMatch[1].replace(/,/g, "") : "",
    code: codeMatch ? codeMatch[1] : "",
  };
}
