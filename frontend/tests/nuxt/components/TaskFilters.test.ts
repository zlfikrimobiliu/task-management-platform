import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TaskFilters from '~/components/TaskFilters.vue'
import type { TaskFilters as Filters } from '~/types'

describe('TaskFilters', () => {
  it('renders filter controls and emits apply', async () => {
    const filters: Filters = {
      page: 1,
      per_page: 10,
      status: '',
      priority: '',
      search: '',
      sort_by: 'created_at',
      sort_dir: 'desc',
    }

    const wrapper = mount(TaskFilters, {
      props: {
        modelValue: filters,
        'onUpdate:modelValue': (value: Filters) => Object.assign(filters, value),
      },
    })

    expect(wrapper.find('#search').exists()).toBe(true)
    expect(wrapper.find('#status').exists()).toBe(true)

    await wrapper.find('input#search').setValue('deploy')
    await wrapper.find('.btn-primary').trigger('click')

    expect(wrapper.emitted('apply')).toHaveLength(1)
    expect(filters.search).toBe('deploy')
  })
})
