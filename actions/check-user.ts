import { currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma';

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