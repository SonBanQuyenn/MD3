import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import type { StoreType } from '../../stores'

export default function Dashboard() {
  const userStore = useSelector((s: StoreType) => s.userStore);

  useEffect(() => {
    if(!userStore.loading) {
      if(!userStore.data) {
        window.location.href = "/"
      }
    }
  }, [userStore.data])
  return (
    <>
      {(userStore.data && !userStore.loading) && <div>Dashboard</div>}
    </>
  )
}
