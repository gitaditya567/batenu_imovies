import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = env.smtp.host
  ? nodemailer.createTransport({ host: env.smtp.host, port: env.smtp.port, auth: { user: env.smtp.user, pass: env.smtp.pass } })
  : null;

export async function sendMail({ to, subject, html }) {
  if (!transporter) {
    if (!env.isTest) console.log(`[mail:dev] para=${to} | ${subject}`);
    return;
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, html });
}

export function newLeadEmail({ owner, property, lead, link }) {
  return {
    to: owner.email,
    subject: `Novo interessado: ${property.title}`,
    html: `<p>Olá, ${owner.name.split(' ')[0]}!</p>
      <p><b>${lead.name}</b> quer saber mais sobre <a href="${link}">${property.title}</a>.</p>
      <p>Telefone: ${lead.phone}${lead.email ? `<br>E-mail: ${lead.email}` : ''}</p>
      ${lead.message ? `<p>Mensagem: “${lead.message}”</p>` : ''}
      <p>Responda rápido: quem responde em até 1 hora tem muito mais chance de fechar.</p>`,
  };
}
