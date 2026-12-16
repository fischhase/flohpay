import { useEffect, useRef, useState } from 'react'
import { Alert } from 'react-native'
import { useApp } from '../context/AppContext'
import { openDonateFlow } from '../lib/donateActions'
import {
  loadMilestoneDismissed,
  milestoneAlertCopy,
  nextMilestoneToShow,
  saveMilestoneDismissed,
  totalSalesRevenue,
  type MilestoneDismissed,
} from '../lib/milestones'
import { scheduleMilestoneDonateNotification } from '../lib/milestoneNotify'

/** Soft once-per-tier Alert + local notification when total sales cross 50 / 200 / 500 €. */
export function MilestoneAlerts() {
  const { sales, ready } = useApp()
  const [dismissed, setDismissed] = useState<MilestoneDismissed | null>(null)
  const showing = useRef(false)
  const prevSalesCount = useRef(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const flags = await loadMilestoneDismissed()
      if (!cancelled) setDismissed(flags)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // „Alle löschen“ clears persisted flags — mirror that in memory.
  useEffect(() => {
    if (prevSalesCount.current > 0 && sales.length === 0) {
      setDismissed({})
      showing.current = false
    }
    prevSalesCount.current = sales.length
  }, [sales.length])

  useEffect(() => {
    if (!ready || dismissed == null || showing.current) return
    const total = totalSalesRevenue(sales)
    const tier = nextMilestoneToShow(total, dismissed)
    if (!tier) return

    showing.current = true
    const { title, message } = milestoneAlertCopy(tier)

    const markDismissed = () => {
      const next = { ...dismissed, [tier]: true }
      setDismissed(next)
      void saveMilestoneDismissed(next)
      showing.current = false
    }

    void scheduleMilestoneDonateNotification({ tier, title, body: message })

    Alert.alert(title, `${message}\n\nMöchtest du FlohPay unterstützen?`, [
      {
        text: 'Später',
        style: 'cancel',
        onPress: markDismissed,
      },
      {
        text: 'Unterstützen',
        onPress: () => {
          markDismissed()
          openDonateFlow()
        },
      },
    ])
  }, [ready, sales, dismissed])

  return null
}
