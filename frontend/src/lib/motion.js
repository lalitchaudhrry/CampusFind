import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// All motion sits behind this query, so "reduce motion" gets the finished page
export const MOTION = '(prefers-reduced-motion: no-preference)'
export const canMove = () => window.matchMedia(MOTION).matches

export { gsap, ScrollTrigger, useGSAP }
