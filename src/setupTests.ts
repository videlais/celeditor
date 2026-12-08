import '@testing-library/jest-dom'
import { setImmediate } from 'node:timers'
import { MessageChannel } from 'node:worker_threads'

Object.defineProperty(globalThis, 'MessageChannel', { value: MessageChannel, configurable: true })
Object.defineProperty(globalThis, 'setImmediate', { value: setImmediate, configurable: true })
