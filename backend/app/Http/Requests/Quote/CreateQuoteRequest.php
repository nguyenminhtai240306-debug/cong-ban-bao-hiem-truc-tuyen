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
        $rawDate = $this->input('start_date');

        if (is_string($rawDate)) {
            $trimmed = trim($rawDate);
            if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $trimmed, $m)) {
                try {
                    $parsed = Carbon::createFromFormat('d/m/Y', $trimmed);
                    if ($parsed && $parsed->format('d/m/Y') === $trimmed) {
                        $this->merge(['start_date' => $parsed->toDateString()]);
                    }
                } catch (\Throwable) {
                    // De validator bao loi dinh dang ngay
                }
            } else {
                $this->merge(['start_date' => $trimmed]);
            }
        }
    }

    public function rules(): array
    {
        return [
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
            'start_date.required' => 'Vui lòng chọn ngày bắt đầu hiệu lực.',
            'start_date.date' => 'Ngày bắt đầu hiệu lực không đúng định dạng.',
            'start_date.after_or_equal' => 'Ngày bắt đầu hiệu lực không được nằm trong quá khứ.',
        ];
    }
}
