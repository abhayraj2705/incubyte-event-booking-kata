import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// The first render in each file also loads the modules; under a full parallel
// run that can exceed the default 1 s that findBy* waits.
configure({ asyncUtilTimeout: 5000 })
