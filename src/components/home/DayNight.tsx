import Image from 'next/image'
import day from '@/assets/photos/facade-day.webp'
import night from '@/assets/photos/facade-night.webp'
import styles from './DayNight.module.css'

/** Scrolls the hospital's entrance from noon to midnight. Two real photographs of the same door. */
export function DayNight() {
  return (
    <section aria-labelledby="day-night-title" className={styles.track}>
      <div className={styles.stage}>
        <div className={styles.dusk} aria-hidden="true" />
        <div className="wrap relative">
          <h2 id="day-night-title" className={`t-1 ${styles.titles}`}>
            <span className={styles.noon}>Open at noon.</span> <span className={styles.midnight}>Open at midnight.</span>
          </h2>
          <div className={styles.body}>
          <div className={styles.frame}>
            <Image src={day} alt="The hospital entrance by day, with plants and a covered drive" fill sizes="(max-width: 80rem) 100vw, 1120px" placeholder="blur" className="object-cover" />
            <div className={styles.curtain}>
              <div className={styles.curtainInner}>
                <Image src={night} alt="The same entrance lit up at night, with people at the door" fill sizes="(max-width: 80rem) 100vw, 1120px" className="object-cover" />
              </div>
            </div>
          </div>
          <p className={`lead ${styles.caption}`}>
            Illness keeps no hours, so neither do we. Emergency care, critical care and the operation rooms are ready 24 hours a day, every day of the year.
          </p>
          </div>
        </div>
      </div>
    </section>
  )
}
