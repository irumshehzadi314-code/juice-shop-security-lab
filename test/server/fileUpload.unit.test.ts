/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { checkUploadSize, checkFileType } from '../../routes/fileUpload'

void describe('fileUpload', () => {
  let req: any
  let res: any

  beforeEach(() => {
    req = { file: { originalname: '' } }
    res = {
      status (code: number) {
        this.statusCode = code
        return this
      },
      json (body: any) {
        this.body = body
        return this
      }
    }
  })

  void describe('upload size validation', () => {
    const sizes = [0, 1, 100, 1000, 10000, 99999, 100000]

    sizes.forEach(size => {
      void it(`should allow files of ${size} bytes`, () => {
        req.file.size = size

        let nextCalled = false
        checkUploadSize(req, res, () => {
          nextCalled = true
        })

        assert.equal(nextCalled, true)
      })
    })
  })

  void it('should reject files larger than 100000 bytes', () => {
    req.file.size = 100001

    checkUploadSize(req, res, () => {})

    assert.equal(res.statusCode, 413)
    assert.equal(res.body.error, 'File size exceeds the allowed limit')
  })

  void it('should reject unsupported file types', () => {
    req.file.originalname = 'hack.exe'

    checkFileType(req, res, () => {})

    assert.equal(res.statusCode, 400)
    assert.equal(res.body.error, 'Invalid file type')
  })

  void it('should allow PDF files', () => {
    req.file.originalname = 'hack.pdf'

    let nextCalled = false
    checkFileType(req, res, () => {
      nextCalled = true
    })

    assert.equal(nextCalled, true)
  })
})