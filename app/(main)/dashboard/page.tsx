import CheckUser from '@/actions/check-user'
import { redirect } from 'next/navigation'

const DashBoardPage = async () => {
   const user = await CheckUser()
   if(!user) return redirect("/sign-in")
  return (
    <div>{user.name}</div>
  )
}

export default DashBoardPage