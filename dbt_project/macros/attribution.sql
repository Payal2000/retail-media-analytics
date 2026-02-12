/*
    Macro: time_to_conversion

    Computes the number of hours between an impression/click and a conversion.
    Returns NULL if either timestamp is NULL.
*/

{% macro time_to_conversion(start_timestamp, end_timestamp) %}
    case
        when {{ end_timestamp }} is not null and {{ start_timestamp }} is not null
        then round(
            timestamp_diff({{ end_timestamp }}, {{ start_timestamp }}, minute) / 60.0,
            2
        )
        else null
    end
{% endmacro %}


/*
    Macro: safe_divide

    Division that returns 0 instead of erroring on divide-by-zero.
    Useful for rate calculations (CTR, CVR, ROAS).
*/

{% macro safe_divide(numerator, denominator, precision=4) %}
    case
        when {{ denominator }} is not null and {{ denominator }} != 0
        then round(cast({{ numerator }} as numeric) / cast({{ denominator }} as numeric), {{ precision }})
        else 0
    end
{% endmacro %}


/*
    Macro: cents_to_dollars

    Converts a value in cents to dollars with proper rounding.
*/

{% macro cents_to_dollars(amount_cents) %}
    round(cast({{ amount_cents }} as numeric) / 100.0, 2)
{% endmacro %}
