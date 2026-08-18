import { Typography } from 'antd'
import { Link } from 'react-router-dom'
import heroImg from '@/assets/hero.png'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/Button'
import styles from './Home.module.css'

const { Title, Paragraph } = Typography

const FEATURES = [
  {
    title: '100% tóc thật',
    text: 'Nguyên liệu tóc tuyển chọn, xử lý an toàn, giữ nếp bền đẹp.',
  },
  {
    title: 'Giao hàng toàn quốc',
    text: 'Đóng gói cẩn thận, hỗ trợ đổi trả trong 7 ngày.',
  },
  {
    title: 'Tư vấn tận tâm',
    text: 'Đội ngũ hỗ trợ chọn mẫu tóc phù hợp với từng khách hàng.',
  },
]

export function Home() {
  return (
    <MainLayout>
      <section className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>Bán Tóc</span>
          <Title level={1} className={styles.title}>
            Tóc đẹp, tự tin tỏa sáng
          </Title>
          <Paragraph className={styles.subtitle}>
            Khám phá bộ sưu tập tóc thật cao cấp — đa dạng kiểu dáng, sẵn sàng đồng hành cùng mọi
            phong cách của bạn.
          </Paragraph>
          <div className={styles.actions}>
            <Button type="primary" size="large">
              Khám phá ngay
            </Button>
            <Link to="/login">
              <Button size="large">Đăng nhập</Button>
            </Link>
          </div>
        </div>
        <div className={styles.imageWrap}>
          <img src={heroImg} alt="Bán Tóc" className={styles.image} />
        </div>
      </section>

      <section className={styles.features}>
        {FEATURES.map((feature) => (
          <div key={feature.title} className={styles.featureCard}>
            <Title level={5} className={styles.featureTitle}>
              {feature.title}
            </Title>
            <Paragraph className={styles.featureText}>{feature.text}</Paragraph>
          </div>
        ))}
      </section>
    </MainLayout>
  )
}
