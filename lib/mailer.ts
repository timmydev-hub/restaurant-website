import * as fs from 'fs-extra';
import * as path from 'path';
import * as handlebars from 'handlebars';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.MAIL_FROM || 'no-reply@example.com';
const FROM_NAME = process.env.MAIL_FROM_NAME || 'Karl Experience Lounge';
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Brand colors matching the frontend
const BRAND_COLORS = {
  primary: '#6b3f1d',
  primaryDark: '#4f2d16',
  secondary: '#d6a548',
  accent: '#22c55e',
  neutral: '#343a40',
  neutralLight: '#f8f9fa',
};

async function sendBrevoRequest(payload: any) {
  const response = await fetch(BREVO_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': API_KEY!,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error('Brevo API Error:', err);
    throw new Error(`Brevo API Error: ${err}`);
  }
  return response.json();
}

export async function sendTextEmail(to: string, subject: string, text: string) {
  return sendBrevoRequest({
    sender: { name: FROM_NAME, email: FROM_EMAIL },
    to: [{ email: to }],
    subject,
    textContent: text,
  });
}

export async function sendHtmlEmail(
  to: string,
  subject: string,
  templateName: string,
  context: Record<string, any>
) {
  const templatePath = path.join(
    process.cwd(),
    'templates',
    `${templateName}.hbs`
  );

  const templateSource = await fs.readFile(templatePath, 'utf-8');
  const compiledTemplate = handlebars.compile(templateSource);

  const htmlContent = compiledTemplate({
    ...context,
    baseUrl: BASE_URL,
    colors: BRAND_COLORS,
  });

  return sendBrevoRequest({
    sender: { name: FROM_NAME, email: FROM_EMAIL },
    to: [{ email: to }],
    subject,
    htmlContent,
  });
}
