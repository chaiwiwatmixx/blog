import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OptimizedImage from '@/components/ui/OptimizedImage';
import CourseLevelBadge from '@/components/course/CourseLevelBadge';
import CurriculumAccordion from '@/components/course/CurriculumAccordion';
import InstructorCard from '@/components/course/InstructorCard';
import RelatedCourses from '@/components/course/RelatedCourses';
import JsonLd, { createCourseSchema, createBreadcrumbListSchema } from '@/components/seo/JsonLd';
import { Course, ApiResponse } from '@/types';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { SITE_URL } from '@/lib/constants';

// ฟังก์ชันดึงข้อมูลคอร์สจาก slug
async function getCourse(slug: string): Promise<Course | null> {
  const API_BASE_URL = process.env.API_URL || 'http://localhost:8080/api/v1';

  try {
    const response = await fetch(`${API_BASE_URL}/public/courses/${slug}`, {
      next: { revalidate: 60 }, // revalidate ทุก 60 วินาที
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Failed to fetch course');
    }

    const data: ApiResponse<Course> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching course:', error);
    return null;
  }
}

// ฟังก์ชันดึงคอร์สที่เกี่ยวข้อง
async function getRelatedCourses(slug: string): Promise<Course[]> {
  const API_BASE_URL = process.env.API_URL || 'http://localhost:8080/api/v1';

  try {
    const response = await fetch(`${API_BASE_URL}/public/courses/${slug}/related`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return [];
    }

    const data: ApiResponse<Course[]> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching related courses:', error);
    return [];
  }
}

// Props ของ page
interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

// Generate metadata สำหรับ SEO
export async function generateMetadata({
  params,
}: CourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);

  if (!course) {
    return {
      title: 'ไม่พบคอร์ส | TechNews',
    };
  }

  return {
    title: `${course.title} | TechNews`,
    description: course.shortDescription,
    openGraph: {
      title: course.title,
      description: course.shortDescription,
      images: course.coverImageUrl ? [course.coverImageUrl] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: course.title,
      description: course.shortDescription,
      images: course.coverImageUrl ? [course.coverImageUrl] : [],
    },
  };
}

/**
 * ฟอร์แมตราคาคอร์ส
 */
function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (numPrice === 0) {
    return 'ฟรี';
  }
  return `฿${numPrice.toLocaleString('th-TH')}`;
}

/**
 * หน้า Course Detail (SSR)
 * แสดง: cover, title, price, instructor card, shortDesc, 
 * what you'll learn, curriculum accordion, target audience, prerequisites, related courses
 * 404 ถ้า course ไม่ exists หรือ status=DRAFT
 */
export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = await params;
  
  // ดึงข้อมูลคอร์สและคอร์สที่เกี่ยวข้องพร้อมกัน
  const [course, relatedCourses] = await Promise.all([
    getCourse(slug),
    getRelatedCourses(slug),
  ]);

  // ถ้าไม่พบคอร์ส หรือ status เป็น DRAFT → 404
  if (!course || course.status === 'DRAFT') {
    notFound();
  }

  // ตรวจสอบว่าเป็นคอร์สฟรีหรือไม่
  const isFree = parseFloat(course.price) === 0;

  // เรียงลำดับ sections และ audiences ตาม order
  const sortedSections = course.sections
    ? [...course.sections].sort((a, b) => a.order - b.order)
    : [];
  
  const sortedLearnItems = course.learnItems
    ? [...course.learnItems].sort((a, b) => a.order - b.order)
    : [];

  const sortedAudiences = course.audiences
    ? [...course.audiences].sort((a, b) => a.order - b.order)
    : [];

  // สร้าง JSON-LD structured data สำหรับ Course
  const courseSchema = createCourseSchema({
    name: course.title,
    description: course.shortDescription,
    image: course.coverImageUrl || undefined,
    provider: {
      name: 'TechNews',
      url: SITE_URL,
    },
    offers: {
      price: course.price.toString(),
      priceCurrency: 'THB',
      availability: isFree ? 'https://schema.org/InStock' : 'https://schema.org/InStock',
    },
    instructor: course.instructor
      ? {
          name: course.instructor.name,
          description: course.instructor.bio || undefined,
          image: course.instructor.avatarUrl || undefined,
        }
      : undefined,
    totalDuration: course.totalDuration || undefined,
    educationalLevel: course.level,
    url: `${SITE_URL}/courses/${slug}`,
  });

  // สร้าง BreadcrumbList JSON-LD
  const breadcrumbSchema = createBreadcrumbListSchema({
    items: [
      { name: 'หน้าแรก', url: SITE_URL },
      { name: 'คอร์สเรียน', url: `${SITE_URL}/courses` },
      { name: course.title, url: `${SITE_URL}/courses/${slug}` },
    ],
  });

  return (
    <>
      {/* Structured Data - JSON-LD */}
      <JsonLd data={courseSchema} />
      <JsonLd data={breadcrumbSchema} />
      
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-900 to-primary-700 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* ข้อมูลคอร์ส */}
            <div>
              {/* Level Badge */}
              <CourseLevelBadge level={course.level} size="md" className="mb-4" />

              {/* ชื่อคอร์ส */}
              <h1 className="text-3xl lg:text-4xl font-bold mb-4">
                {course.title}
              </h1>

              {/* รายละเอียดสั้น */}
              <p className="text-lg text-primary-100 mb-6">
                {course.shortDescription}
              </p>

              {/* ข้อมูลผู้สอน (compact) */}
              {course.instructor && (
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden">
                    <OptimizedImage
                      src={course.instructor.avatarUrl || '/images/placeholder-avatar.jpg'}
                      alt={course.instructor.name}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                  <div>
                    <p className="text-sm text-primary-200">ผู้สอน</p>
                    <p className="font-medium">{course.instructor.name}</p>
                  </div>
                </div>
              )}

              {/* ราคาและ CTA */}
              <div className="flex items-center gap-4">
                <span className={`text-3xl font-bold ${isFree ? 'text-green-400' : 'text-white'}`}>
                  {formatPrice(course.price)}
                </span>
                {course.totalDuration && (
                  <span className="text-primary-200 flex items-center gap-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {course.totalDuration}
                  </span>
                )}
              </div>
            </div>

            {/* รูปภาพคอร์ส */}
            <div className="relative aspect-video rounded-xl overflow-hidden shadow-2xl">
              <OptimizedImage
                src={course.coverImageUrl || '/images/placeholder-course.jpg'}
                alt={course.title}
                fill
                className="object-cover"
                sizes={IMAGE_SIZES.HERO}
                priority={true}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* What You'll Learn */}
            {sortedLearnItems.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  สิ่งที่คุณจะได้เรียนรู้
                </h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sortedLearnItems.map((item) => (
                    <li key={item.id} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-700">{item.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Curriculum */}
            {sortedSections.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  เนื้อหาหลักสูตร
                </h2>
                <CurriculumAccordion sections={sortedSections} />
              </div>
            )}

            {/* Full Description */}
            {course.fullDescription && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  รายละเอียดคอร์ส
                </h2>
                <div
                  className="prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: course.fullDescription }}
                />
              </div>
            )}

            {/* Target Audience */}
            {sortedAudiences.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  คอร์สนี้เหมาะสำหรับ
                </h2>
                <ul className="space-y-2">
                  {sortedAudiences.map((audience) => (
                    <li key={audience.id} className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="text-gray-700">{audience.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Instructor Card */}
              {course.instructor && (
                <InstructorCard instructor={course.instructor} />
              )}

              {/* Course Stats */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  ข้อมูลคอร์ส
                </h3>
                <ul className="space-y-3">
                  {/* ระดับ */}
                  <li className="flex items-center justify-between">
                    <span className="text-gray-600">ระดับ</span>
                    <CourseLevelBadge level={course.level} size="sm" />
                  </li>
                  {/* ระยะเวลา */}
                  {course.totalDuration && (
                    <li className="flex items-center justify-between">
                      <span className="text-gray-600">ระยะเวลา</span>
                      <span className="font-medium text-gray-900">{course.totalDuration}</span>
                    </li>
                  )}
                  {/* จำนวน Sections */}
                  {course._count?.sections !== undefined && (
                    <li className="flex items-center justify-between">
                      <span className="text-gray-600">หมวดหมู่</span>
                      <span className="font-medium text-gray-900">{course._count.sections} หมวด</span>
                    </li>
                  )}
                  {/* ราคา */}
                  <li className="flex items-center justify-between">
                    <span className="text-gray-600">ราคา</span>
                    <span className={`font-bold ${isFree ? 'text-green-600' : 'text-primary-600'}`}>
                      {formatPrice(course.price)}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <RelatedCourses
            courses={relatedCourses}
            currentCourseSlug={slug}
            maxCourses={4}
          />
        )}
      </section>
    </div>
    </>
  );
}
