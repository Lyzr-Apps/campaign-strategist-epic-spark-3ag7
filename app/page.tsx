'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent, extractText } from '@/lib/aiAgent'
import { uploadAndTrainDocument, getDocuments, validateFile } from '@/lib/ragKnowledgeBase'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { FiSend, FiUpload, FiX, FiFileText, FiDatabase, FiChevronRight, FiAlertCircle, FiCheckCircle, FiInfo, FiUser, FiLoader } from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi2'
import { RiRobot2Line } from 'react-icons/ri'

const AGENT_ID = '699e434a061ba2bc947ebaa7'
const RAG_ID = '699e433ae9e49857cb7ae406'

const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--destructive': '0 84% 60%',
  '--radius': '0.875rem',
} as React.CSSProperties

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface BrandField {
  id: string
  label: string
  helperText: string
  textContent: string
  files: File[]
}

const SAMPLE_BRAND_DATA: Record<string, string> = {
  brand_strategy: 'Our brand is positioned as a premium, wellness-focused beverage company targeting health-conscious millennials and Gen Z consumers. We differentiate through organic, sustainably-sourced ingredients and transparent supply chain practices. Our competitive advantage lies in our proprietary cold-brew process that preserves maximum nutrients.',
  brand_identity: 'Our brand voice is warm, knowledgeable, and approachable. We use earthy, natural color palettes with forest greens and warm ambers. Our values center on sustainability, transparency, and community health. Typography is clean and modern with serif accents for premium feel.',
  target_audience: 'Primary: Health-conscious millennials (25-35) in urban areas, household income $60K+, active lifestyle, willing to pay premium for quality. Secondary: Gen Z (18-24) eco-conscious students and young professionals. Psychographic: Values authenticity, sustainability, and personal wellness.',
  product_occasion: 'Morning Boost: Cold-brew green tea for pre-workout energy. Afternoon Refresh: Sparkling herbal infusions for midday pick-me-up. Social Gatherings: Premium bottled cocktail mixers for entertaining. Self-Care Rituals: Calming chamomile and lavender blends for evening wind-down.',
  price_elasticity: 'Premium tier ($5.99-$7.99): Core cold-brew line, low elasticity, loyal customer base. Mid tier ($3.99-$4.99): Sparkling infusions, moderate elasticity, competitive with Spindrift/LaCroix. Value packs ($24.99/12-pack): High volume driver, elastic to promotional pricing. Competitor benchmarking shows 15% price premium justified by organic certification.',
}

const SAMPLE_CHAT_MESSAGES: ChatMessage[] = [
  {
    role: 'user',
    content: 'I want to create a summer campaign to launch our new sparkling herbal infusion line targeting urban millennials.',
  },
  {
    role: 'assistant',
    content: `## Summer Sparkling Launch Campaign Strategy

### Campaign Overview
Based on your brand positioning as a premium wellness beverage and your target audience of health-conscious urban millennials, here is a comprehensive campaign strategy for your sparkling herbal infusion launch.

### Campaign Theme
**"Naturally Sparkling Moments"** -- Connecting the effervescence of the product with spontaneous, joyful moments in urban life.

### Target Audience Activation
- **Primary Segment:** Urban millennials (25-35), health-conscious, active lifestyle
- **Occasion Focus:** Afternoon Refresh and Social Gatherings from your occasion matrix
- **Price Positioning:** Mid-tier ($3.99-$4.99), competitive with Spindrift/LaCroix

### Channel Strategy
1. **Instagram & TikTok** -- Short-form video content showing "sparkling moments" in urban settings
2. **Sampling Events** -- Partner with yoga studios, co-working spaces, and farmers markets
3. **Influencer Partnerships** -- Micro-influencers in wellness and sustainable living niches
4. **Retail Activation** -- End-cap displays at Whole Foods and specialty grocers

### Key Messages
- Organic, sustainably-sourced ingredients you can trust
- The perfect midday pick-me-up without artificial anything
- Share sparkling moments with friends who care about what they drink

### Budget Allocation
- Digital Media: 40%
- Sampling & Events: 25%
- Influencer: 20%
- Retail POS: 15%

### Timeline
- **Weeks 1-2:** Teaser content and influencer seeding
- **Weeks 3-4:** Launch with sampling events and digital push
- **Weeks 5-8:** Sustain with user-generated content and retail activation`,
  },
  {
    role: 'user',
    content: 'Can you refine the influencer strategy? I want to focus on nano-influencers with strong local community ties.',
  },
  {
    role: 'assistant',
    content: `## Refined Nano-Influencer Strategy

### Why Nano-Influencers
Given your brand values of authenticity, community, and transparency, nano-influencers (1K-10K followers) deliver:
- **Higher engagement rates** (5-8% vs 1-3% for macro)
- **Stronger trust signals** aligned with your transparent brand voice
- **Local community connections** that drive trial at nearby retail locations

### Selection Criteria
- **Follower Range:** 1,000 - 10,000
- **Content Themes:** Wellness, sustainable living, local food scene, fitness
- **Geography:** Top 10 target metro areas
- **Engagement Rate:** Minimum 5% average
- **Brand Fit:** Already posts about organic/natural products authentically

### Activation Tiers
1. **Community Champions (50 influencers):** Monthly product boxes, exclusive flavor previews, local event invitations
2. **Sampling Partners (100 influencers):** One-time product kits with branded sharing moments
3. **Ambassador Program (10 influencers):** Quarterly contracts, co-created content, community event hosting

### Content Pillars
- **"My Sparkling Moment"** -- Authentic daily integration shots
- **"Ingredient Spotlight"** -- Educational content about organic sourcing
- **"Share the Sparkle"** -- Community gathering and gifting moments

### Measurement Framework
- Track unique discount codes per influencer
- Monitor local retail sell-through in influencer markets
- Measure earned media value and user-generated content volume
- Target: 3x ROI on influencer spend within 90 days`,
  },
]

// Markdown renderer
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {formatInline(line.slice(4))}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {formatInline(line.slice(3))}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {formatInline(line.slice(2))}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

// Error Boundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// Brand Field Component
function BrandFieldInput({
  field,
  onTextChange,
  onFileAdd,
  onFileRemove,
}: {
  field: BrandField
  onTextChange: (id: string, value: string) => void
  onFileAdd: (id: string, files: FileList) => void
  onFileRemove: (id: string, index: number) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor={field.id} className="text-sm font-medium text-foreground">
          {field.label}
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="h-8 text-xs gap-1.5 border-border hover:bg-secondary"
        >
          <FiUpload className="h-3.5 w-3.5" />
          Attach File
        </Button>
      </div>
      <Textarea
        id={field.id}
        placeholder={field.helperText}
        value={field.textContent}
        onChange={(e) => onTextChange(field.id, e.target.value)}
        className="min-h-[100px] resize-y bg-card border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onFileAdd(field.id, e.target.files)
            e.target.value = ''
          }
        }}
      />
      {field.files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {field.files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground text-xs"
            >
              <FiFileText className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate max-w-[150px]">{file.name}</span>
              <button
                type="button"
                onClick={() => onFileRemove(field.id, idx)}
                className="ml-1 hover:text-destructive transition-colors"
              >
                <FiX className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{field.helperText}</p>
    </div>
  )
}

// Chat Message Component
function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  const isSystem = message.role === 'system'

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm">
          <HiOutlineSparkles className="h-4 w-4" style={{ color: 'hsl(24 95% 53%)' }} />
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className={cn('flex gap-3 mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
        >
          <RiRobot2Line className="h-4 w-4 text-white" />
        </div>
      )}
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card border border-border text-card-foreground'
        )}
        style={isUser ? { background: 'hsl(24 95% 53%)' } : undefined}
      >
        {isUser ? (
          <p className="text-sm">{message.content}</p>
        ) : (
          renderMarkdown(message.content)
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <FiUser className="h-4 w-4 text-secondary-foreground" />
        </div>
      )}
    </div>
  )
}

// Agent Status Component
function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiInfo className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agent Status</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'w-2 h-2 rounded-full',
                activeAgentId === AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40'
              )}
            />
            <span className="text-sm text-foreground">Campaign Strategy Agent</span>
          </div>
          <Badge
            variant="outline"
            className="text-[10px] px-2 py-0 border-border text-muted-foreground"
          >
            {activeAgentId === AGENT_ID ? 'Active' : 'Ready'}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Generates contextually grounded campaign strategies using your brand knowledge base.
        </p>
      </CardContent>
    </Card>
  )
}

export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'setup' | 'builder'>('setup')

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Brand setup state
  const [brandFields, setBrandFields] = useState<BrandField[]>([
    { id: 'brand_strategy', label: 'Brand Strategy', helperText: 'Describe your overall brand strategy and positioning.', textContent: '', files: [] },
    { id: 'brand_identity', label: 'Brand Identity', helperText: 'Detail your brand voice, visual identity, and values.', textContent: '', files: [] },
    { id: 'target_audience', label: 'Target Audience', helperText: 'Define your target demographics, psychographics, and segments.', textContent: '', files: [] },
    { id: 'product_occasion', label: 'Product Occasion Matrix', helperText: 'Map your products to consumption occasions and contexts.', textContent: '', files: [] },
    { id: 'price_elasticity', label: 'Price Elasticity', helperText: 'Outline pricing sensitivity, tiers, and competitive positioning.', textContent: '', files: [] },
  ])

  // KB state
  const [kbStatus, setKbStatus] = useState<'not_created' | 'building' | 'active'>('not_created')
  const [kbBuilding, setKbBuilding] = useState(false)
  const [kbProgress, setKbProgress] = useState(0)
  const [kbMessage, setKbMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Agent activity tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Check KB status on mount
  useEffect(() => {
    const checkKB = async () => {
      try {
        const result = await getDocuments(RAG_ID)
        if (result.success && Array.isArray(result.documents) && result.documents.length > 0) {
          setKbStatus('active')
        }
      } catch {
        // KB not created yet, leave as not_created
      }
    }
    checkKB()
  }, [])

  // Scroll chat to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  // Handle sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setBrandFields((prev) =>
        prev.map((field) => ({
          ...field,
          textContent: SAMPLE_BRAND_DATA[field.id] ?? field.textContent,
        }))
      )
      setChatMessages(SAMPLE_CHAT_MESSAGES)
    } else {
      setBrandFields((prev) =>
        prev.map((field) => ({
          ...field,
          textContent: '',
          files: [],
        }))
      )
      setChatMessages([])
    }
  }, [showSampleData])

  // Brand field handlers
  const handleTextChange = useCallback((id: string, value: string) => {
    setBrandFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, textContent: value } : f))
    )
  }, [])

  const handleFileAdd = useCallback((id: string, fileList: FileList) => {
    const newFiles: File[] = []
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i]
      const validation = validateFile(file)
      if (validation.valid) {
        newFiles.push(file)
      }
    }
    if (newFiles.length > 0) {
      setBrandFields((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, files: [...f.files, ...newFiles] } : f
        )
      )
    }
  }, [])

  const handleFileRemove = useCallback((id: string, index: number) => {
    setBrandFields((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, files: f.files.filter((_, i) => i !== index) } : f
      )
    )
  }, [])

  // Build Knowledge Base
  const handleBuildKB = async () => {
    setKbBuilding(true)
    setKbStatus('building')
    setKbMessage(null)
    setKbProgress(0)

    const totalItems: { type: 'text' | 'file'; fieldId: string; file?: File; text?: string }[] = []

    for (const field of brandFields) {
      if (field.textContent.trim()) {
        totalItems.push({ type: 'text', fieldId: field.id, text: field.textContent.trim() })
      }
      for (const file of field.files) {
        totalItems.push({ type: 'file', fieldId: field.id, file })
      }
    }

    if (totalItems.length === 0) {
      setKbMessage({ type: 'error', text: 'Please provide text or documents for at least one field before building the knowledge base.' })
      setKbBuilding(false)
      setKbStatus('not_created')
      return
    }

    let successCount = 0
    let failCount = 0

    for (let i = 0; i < totalItems.length; i++) {
      const item = totalItems[i]
      try {
        if (item.type === 'text' && item.text) {
          const textBlob = new Blob([item.text], { type: 'text/plain' })
          const textFile = new File([textBlob], `${item.fieldId}.txt`, { type: 'text/plain' })
          const result = await uploadAndTrainDocument(RAG_ID, textFile)
          if (result.success) {
            successCount++
          } else {
            failCount++
          }
        } else if (item.type === 'file' && item.file) {
          const result = await uploadAndTrainDocument(RAG_ID, item.file)
          if (result.success) {
            successCount++
          } else {
            failCount++
          }
        }
      } catch {
        failCount++
      }
      setKbProgress(Math.round(((i + 1) / totalItems.length) * 100))
    }

    if (successCount > 0) {
      setKbStatus('active')
      setKbMessage({
        type: 'success',
        text: `Knowledge base created successfully. ${successCount} item${successCount > 1 ? 's' : ''} uploaded.${failCount > 0 ? ` ${failCount} failed.` : ''}`,
      })
    } else {
      setKbStatus('not_created')
      setKbMessage({ type: 'error', text: 'Failed to build knowledge base. Please try again.' })
    }

    setKbBuilding(false)
  }

  // Send chat message
  const handleSendMessage = async () => {
    const message = chatInput.trim()
    if (!message || chatLoading) return

    setChatInput('')
    setChatError(null)

    const userMessage: ChatMessage = { role: 'user', content: message }
    setChatMessages((prev) => [...prev, userMessage])

    setChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const strategyText =
          result?.response?.result?.response ??
          result?.response?.message ??
          extractText(result.response) ??
          'No response received.'
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: typeof strategyText === 'string' ? strategyText : JSON.stringify(strategyText),
        }
        setChatMessages((prev) => [...prev, assistantMessage])
      } else {
        const errorText = result?.error ?? result?.response?.message ?? 'Failed to get a response. Please try again.'
        setChatError(errorText)
      }
    } catch (err) {
      setActiveAgentId(null)
      setChatError('An unexpected error occurred. Please try again.')
    }

    setChatLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const kbStatusBadge = () => {
    switch (kbStatus) {
      case 'active':
        return (
          <Badge className="gap-1.5 bg-green-100 text-green-800 border-green-200 hover:bg-green-100">
            <FiCheckCircle className="h-3 w-3" />
            Active
          </Badge>
        )
      case 'building':
        return (
          <Badge className="gap-1.5 bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">
            <FiLoader className="h-3 w-3 animate-spin" />
            Building...
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="gap-1.5 border-border text-muted-foreground">
            <FiDatabase className="h-3 w-3" />
            Not Created
          </Badge>
        )
    }
  }

  const hasAnyContent = brandFields.some((f) => f.textContent.trim() || f.files.length > 0)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground" >
        {/* Gradient background layer */}
        <div
          className="fixed inset-0 -z-10"
          style={{
            background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)',
          }}
        />

        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-border" style={{ background: 'hsla(30, 40%, 98%, 0.85)' }}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-16">
              {/* App Name */}
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
                  style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
                >
                  <HiOutlineSparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold tracking-tight text-foreground" style={{ letterSpacing: '-0.01em' }}>
                    Campaign Strategy Builder
                  </h1>
                </div>
              </div>

              {/* Nav Tabs + Sample Toggle */}
              <div className="flex items-center gap-4">
                <nav className="flex items-center bg-secondary rounded-xl p-1">
                  <button
                    onClick={() => setActiveTab('setup')}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                      activeTab === 'setup'
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Brand Setup
                  </button>
                  <button
                    onClick={() => setActiveTab('builder')}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                      activeTab === 'builder'
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    Strategy Builder
                  </button>
                </nav>

                <Separator orientation="vertical" className="h-6" />

                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">
                    Sample Data
                  </Label>
                  <Switch
                    id="sample-toggle"
                    checked={showSampleData}
                    onCheckedChange={setShowSampleData}
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Brand Setup Screen */}
          {activeTab === 'setup' && (
            <div className="space-y-6">
              {/* KB Status Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>
                    Brand Knowledge Base
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Fill in your brand dimensions and upload supporting documents to build your campaign knowledge base.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">Knowledge Base Status:</span>
                  {kbStatusBadge()}
                </div>
              </div>

              {/* Status Message */}
              {kbMessage && (
                <div
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm',
                    kbMessage.type === 'success'
                      ? 'bg-green-50 text-green-800 border border-green-200'
                      : 'bg-red-50 text-red-800 border border-red-200'
                  )}
                >
                  {kbMessage.type === 'success' ? (
                    <FiCheckCircle className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
                  )}
                  {kbMessage.text}
                </div>
              )}

              {/* Brand Fields */}
              <div className="space-y-4">
                {brandFields.map((field) => (
                  <Card key={field.id} className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <BrandFieldInput
                        field={field}
                        onTextChange={handleTextChange}
                        onFileAdd={handleFileAdd}
                        onFileRemove={handleFileRemove}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Build Progress */}
              {kbBuilding && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Building knowledge base...</span>
                    <span className="text-foreground font-medium">{kbProgress}%</span>
                  </div>
                  <Progress value={kbProgress} className="h-2" />
                </div>
              )}

              {/* Build KB Button */}
              <div className="flex justify-center pt-2">
                <Button
                  onClick={handleBuildKB}
                  disabled={kbBuilding || !hasAnyContent}
                  size="lg"
                  className="gap-2 px-8 py-3 text-base font-medium rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl"
                  style={{
                    background: hasAnyContent && !kbBuilding
                      ? 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))'
                      : undefined,
                  }}
                >
                  {kbBuilding ? (
                    <>
                      <FiLoader className="h-5 w-5 animate-spin" />
                      Building Knowledge Base...
                    </>
                  ) : (
                    <>
                      <FiDatabase className="h-5 w-5" />
                      Build Knowledge Base
                    </>
                  )}
                </Button>
              </div>

              {/* Agent Status */}
              <AgentStatusPanel activeAgentId={activeAgentId} />
            </div>
          )}

          {/* Strategy Builder Screen */}
          {activeTab === 'builder' && (
            <div className="flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
              {/* Chat Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground" style={{ letterSpacing: '-0.01em' }}>
                    Strategy Builder
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Describe your campaign objective and get AI-generated strategies grounded in your brand data.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">KB:</span>
                  {kbStatusBadge()}
                </div>
              </div>

              {/* Chat Messages Area */}
              <Card className="flex-1 bg-card border-border shadow-sm overflow-hidden flex flex-col">
                <ScrollArea className="flex-1 p-6">
                  <div className="space-y-1">
                    {/* Welcome Message */}
                    {chatMessages.length === 0 && !showSampleData && (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div
                          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg"
                          style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
                        >
                          <HiOutlineSparkles className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          {kbStatus === 'active'
                            ? 'Your brand knowledge base is ready.'
                            : 'Welcome to Strategy Builder'}
                        </h3>
                        <p className="text-sm text-muted-foreground max-w-md">
                          {kbStatus === 'active'
                            ? 'Describe your campaign objective and I will build a strategy using your brand data.'
                            : 'Set up your brand knowledge base first in the Brand Setup tab, then come back here to generate campaign strategies.'}
                        </p>
                        {kbStatus !== 'active' && (
                          <Button
                            variant="outline"
                            className="mt-4 gap-2"
                            onClick={() => setActiveTab('setup')}
                          >
                            Go to Brand Setup
                            <FiChevronRight className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Chat Messages */}
                    {chatMessages.map((msg, idx) => (
                      <ChatMessageBubble key={idx} message={msg} />
                    ))}

                    {/* Loading Indicator */}
                    {chatLoading && (
                      <div className="flex gap-3 mb-4">
                        <div
                          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
                        >
                          <RiRobot2Line className="h-4 w-4 text-white" />
                        </div>
                        <div className="bg-card border border-border rounded-2xl px-4 py-3">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <FiLoader className="h-4 w-4 animate-spin" />
                            Crafting your campaign strategy...
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Error Message */}
                    {chatError && (
                      <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200 mb-4">
                        <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
                        {chatError}
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>
                </ScrollArea>

                {/* Input Bar */}
                <div className="border-t border-border p-4">
                  <div className="flex items-end gap-3">
                    <Textarea
                      placeholder="Describe your campaign goal..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={chatLoading}
                      className="flex-1 min-h-[44px] max-h-[120px] resize-none bg-background border-border text-foreground placeholder:text-muted-foreground focus:ring-ring"
                      rows={1}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={chatLoading || !chatInput.trim()}
                      className="h-11 w-11 rounded-xl p-0 shadow-md transition-all duration-200"
                      style={{
                        background: chatInput.trim() && !chatLoading
                          ? 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))'
                          : undefined,
                      }}
                    >
                      {chatLoading ? (
                        <FiLoader className="h-5 w-5 animate-spin" />
                      ) : (
                        <FiSend className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send, Shift+Enter for new line
                  </p>
                </div>
              </Card>

              {/* Agent Status */}
              <div className="mt-4">
                <AgentStatusPanel activeAgentId={activeAgentId} />
              </div>
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
