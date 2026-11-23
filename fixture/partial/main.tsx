import { createRoot } from 'react-dom/client'

import { Button } from './components/ui'
import './styles.css'

createRoot(document.getElementById('root')!).render(<Button variant="primary">Save</Button>)
