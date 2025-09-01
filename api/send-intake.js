import { Resend } from 'resend'
export const config = { runtime: 'edge' }
export default async function handler(req){
  const resend = new Resend(process.env.RESEND_API_KEY)
  const form = await req.formData()
  const body = Array.from(form.entries()).map(([k,v])=>`${k}: ${v}`).join('\n')
  const disclaimer = '\n\nDBA notice: Our DBA service fee is $50. County fees are separate and will be charged at the time of filing (estimated between $25–$50, varies by county).'
  await resend.emails.send({
    from: 'noreply@yourdomain.com',
    to: [process.env.ADMIN_EMAIL || 'info@corp-xpress.com'],
    subject: 'New Incorporation Intake',
    text: body + disclaimer
  })
  return new Response('ok', {status:200})
}