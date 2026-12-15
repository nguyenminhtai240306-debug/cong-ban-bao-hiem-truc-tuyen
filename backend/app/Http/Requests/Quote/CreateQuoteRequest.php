<?php

namespace App\Http\Requests\Quote;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class CreateQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $productType = $this->input('product_type', 'motorbike');
        $merge = [
            'product_type' => is_string($productType) ? strtolower(trim($productType)) : 'motorbike',
        ];

        if ($this->has('destination') && is_string($this->input('destination'))) {
            $merge['destination'] = trim($this->input('destination'));
        }

        $rawDate = $this->input('start_date');

        if (is_string($rawDate)) {
            $trimmed = trim($rawDate);
            if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $trimmed, $m)) {
                try {
                    $parsed = Carbon::createFromFormat('d/m/Y', $trimmed);
                    if ($parsed && $parsed->format('d/m/Y') === $trimmed) {
                        $merge['start_date'] = $parsed->toDateString();
                    }
                } catch (\Throwable) {
                    // De validator bao loi dinh dang ngay
                }
            } else {
                $merge['start_date'] = $trimmed;
            }
        }

        $this->merge($merge);
    }

    public function rules(): array
    {
        $isTravel = $this->input('product_type') === 'travel';

        if ($isTravel) {
            return [
                'product_type' => ['required', Rule::in(['motorbike', 'travel'])],
                'travel_package_id' => [
                    'required',
                    'integer',
                    Rule::exists('travel_packages', 'id')->where('is_active', true),
                ],
                'trip_days' => ['required', 'integer', 'min:1', 'max:30'],
                'travelers_count' => ['required', 'integer', 'min:1', 'max:10'],
                'start_date' => ['required', 'date', 'after_or_equal:today'],
                'destination' => ['nullable', 'string', 'max:120'],
            ];
        }

        return [
            'product_type' => ['required', Rule::in(['motorbike', 'travel'])],
            'vehicle_type_id' => [
                'required',
                'integer',
                Rule::exists('vehicle_types', 'id')->where('is_active', true),
            ],
            'years' => ['required', 'integer', 'min:1', 'max:3'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'license_plate' => ['nullable', 'string', 'max:30'],
        ];
    }

    public function messages(): array
    {
        return [
            'vehicle_type_id.required' => 'Vui lòng chọn loại xe.',
            'vehicle_type_id.exists' => 'Loại xe không hợp lệ hoặc đã ngừng áp dụng.',
            'years.required' => 'Vui lòng chọn thời hạn bảo hiểm.',
            'years.min' => 'Thời hạn bảo hiểm tối thiểu là 1 năm.',
            'years.max' => 'Thời hạn bảo hiểm tối đa là 3 năm.',
            'travel_package_id.required' => 'Vui lòng chọn gói bảo hiểm du lịch.',
            'travel_package_id.exists' => 'Gói bảo hiểm du lịch không hợp lệ hoặc đã ngừng áp dụng.',
            'trip_days.required' => 'Vui lòng nhập số ngày chuyến đi.',
            'trip_days.min' => 'Thời gian chuyến đi tối thiểu là 1 ngày.',
            'trip_days.max' => 'Thời gian chuyến đi tối đa là 30 ngày mỗi đơn.',
            'travelers_count.required' => 'Vui lòng chọn số người tham gia.',
            'travelers_count.min' => 'Số người tham gia tối thiểu là 1 người.',
            'travelers_count.max' => 'Mỗi đơn hỗ trợ tối đa 10 người.',
            'start_date.required' => 'Vui lòng chọn ngày bắt đầu hiệu lực.',
            'start_date.date' => 'Ngày bắt đầu hiệu lực không đúng định dạng.',
            'start_date.after_or_equal' => 'Ngày bắt đầu hiệu lực không được nằm trong quá khứ.',
        ];
    }
}
