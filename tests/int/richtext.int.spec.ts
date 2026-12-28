import { describe, expect, it } from 'vitest'

import {
  collectLexicalUrls,
  convertPastedHtml,
  convertPastedPlainText,
  validateLexicalLinks,
} from '@/lib/richtext/paste'
import { richTextField } from '@/payload/fields/richText'

describe('shared richText factory & FR-PB-10/11/12', () => {
  it('builds a Lexical richText field with validateLexicalLinks', () => {
    const field = richTextField({ name: 'body', subheadings: true })
    expect(field.type).toBe('richText')
    expect(field.validate).toBeTypeOf('function')
  })

  it('rejects disallowed href schemes in Lexical link nodes (FR-PB-12)', () => {
    const makeDoc = (url: string, linkType = 'custom') => ({
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [
              {
                type: 'link',
                fields: { linkType, url },
                children: [{ type: 'text', text: 'Click' }],
              },
            ],
          },
        ],
      },
    })

    expect(collectLexicalUrls(makeDoc('https://samsglobal.co.uk/'))).toEqual([
      'https://samsglobal.co.uk/',
    ])
    expect(validateLexicalLinks(makeDoc('https://samsglobal.co.uk/'))).toBe(true)
    expect(validateLexicalLinks(makeDoc('mailto:contact@samsglobal.co.uk'))).toBe(true)
    expect(validateLexicalLinks(makeDoc('tel:+441234567890'))).toBe(true)
    expect(validateLexicalLinks(makeDoc('#agenda'))).toBe(true)
    expect(validateLexicalLinks(makeDoc('/brochures/'))).toBe(true)

    expect(validateLexicalLinks(makeDoc('javascript:alert(1)'))).toContain('Invalid link')
    expect(validateLexicalLinks(makeDoc('http://insecure.example.com'))).toContain('Invalid link')
    expect(validateLexicalLinks(makeDoc('data:text/html,hi'))).toContain('Invalid link')
    expect(validateLexicalLinks(makeDoc('javascript:alert(1)', 'internal'))).toBe(true)
  })

  it('converts pasted Microsoft Word HTML keeping structure and dropping fonts/colours (FR-PB-10)', () => {
    const wordHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office">
      <head><style>.MsoNormal{font-family:Calibri;color:red;}</style></head>
      <body>
        <h2 style="font-family:Calibri;color:#123456">Programme overview</h2>
        <p class="MsoNormal" style="color:rgb(255,0,0);font-size:11pt">Welcome <b>delegates</b> to <i>Sheffield</i>.<br>Line two.</p>
        <p class="MsoListParagraphCxSpFirst" style="mso-list:l0"><span>·&nbsp;</span>Keynote session</p>
        <p class="MsoListParagraphCxSpLast" style="mso-list:l0"><span>·&nbsp;</span>Panel <a href="https://samsglobal.co.uk/about/" style="color:blue">details</a></p>
      </body>
      </html>
    `
    expect(convertPastedHtml(wordHtml)).toBe(
      '### Programme overview\n\nWelcome **delegates** to *Sheffield*.\nLine two.\n\n- Keynote session\n- Panel [details](https://samsglobal.co.uk/about/)',
    )
  })

  it('converts pasted Google Docs HTML spans and lists while stripping styles and unsafe links (FR-PB-10)', () => {
    const docsHtml = `
      <meta charset="utf-8">
      <b id="docs-internal-guid-123" style="font-weight:normal;">
        <p dir="ltr" style="line-height:1.38;"><span style="font-size:11pt;font-family:Arial;color:#000000;font-weight:700;">Bold item</span> and <span style="font-style:italic;color:#333;">italic</span></p>
        <ul>
          <li><p><span style="font-family:Arial;">First point</span></p></li>
          <li><p><a href="javascript:alert(1)">Unsafe link</a></p></li>
        </ul>
      </b>
    `
    expect(convertPastedHtml(docsHtml)).toBe(
      '**Bold item** and *italic*\n\n- First point\n- Unsafe link',
    )
  })

  it('converts pasted plain text with bullet characters into list items (FR-PB-11)', () => {
    const plain = 'Agenda highlights:\r\n• Welcome coffee\r\n· Opening remarks\r\n* Networking lunch'
    expect(convertPastedPlainText(plain)).toBe(
      'Agenda highlights:\n- Welcome coffee\n- Opening remarks\n- Networking lunch',
    )
  })
})
