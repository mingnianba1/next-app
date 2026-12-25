import { currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma';

// 检查当前 Clerk 登录用户是否已同步到数据库；首次登录时自动在 User 表创建记录。
async function CheckUser(){
  const user = await currentUser()
  if(!user) return null
   const existing = await prisma.user.findUnique({
    where: {
      clerkId: user.id
    }
   })
  if(existing) return existing
  const email = user.emailAddresses[0]?.emailAddress
  if(!email) return null
  return prisma.user.create({
    data: {
      clerkId: user.id,
      email,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || null,
      imageUrl: user.imageUrl,
    },
  })
}

export default CheckUser